<?php

namespace Tests\Feature;

use App\Models\Gym;
use App\Models\GymOpeningHour;
use App\Models\MembershipPlan;
use App\Models\TrainingSession;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class ExploreApiTest extends TestCase
{
    use RefreshDatabase;

    #[TestWith(['/api/v1/explore/plans'])]
    #[TestWith(['/api/v1/explore/gyms'])]
    #[TestWith(['/api/v1/explore/options'])]
    #[TestWith(['/api/v1/explore/locations/plans'])]
    public function test_explore_requires_authentication(string $path): void
    {
        $this->getJson($path)->assertUnauthorized();
    }

    public function test_plan_filters_use_real_facilities_area_type_duration_and_normalized_price(): void
    {
        $gym = Gym::factory()->create(['area' => 'Botanica', 'facilities' => ['Saună', 'Parcare']]);
        $match = MembershipPlan::factory()->for($gym)->create(['category' => 'part_time', 'duration_days' => 90, 'price_amount' => 90000, 'currency' => 'MDL']);
        MembershipPlan::factory()->for($gym)->create(['category' => 'part_time', 'duration_days' => 90, 'price_amount' => 180000, 'currency' => 'MDL']);
        MembershipPlan::factory()->for(Gym::factory()->state(['area' => 'Centru', 'facilities' => ['Saună']]))->create(['category' => 'part_time', 'duration_days' => 90, 'price_amount' => 90000, 'currency' => 'MDL']);
        $query = http_build_query(['areas' => ['Botanica'], 'facilities' => ['Saună', 'Parcare'], 'categories' => ['part_time'], 'duration_days' => 90, 'min_price' => 250, 'max_price' => 350]);

        $this->actingAs(User::factory()->create())->getJson('/api/v1/explore/plans?'.$query)
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $match->id)
            ->assertJsonPath('data.0.price_per_30_days', 300)->assertJsonPath('data.0.gym.area', 'Botanica');
    }

    public function test_inactive_gyms_and_plans_are_hidden_and_price_sort_is_paginated(): void
    {
        $gym = Gym::factory()->create();
        $cheap = MembershipPlan::factory()->for($gym)->create(['price_amount' => 30000, 'duration_days' => 30, 'currency' => 'MDL']);
        $expensive = MembershipPlan::factory()->for($gym)->create(['price_amount' => 180000, 'duration_days' => 90, 'currency' => 'MDL']);
        MembershipPlan::factory()->for($gym)->create(['is_active' => false]);
        MembershipPlan::factory()->for(Gym::factory()->state(['is_active' => false]))->create();

        $this->actingAs(User::factory()->create())->getJson('/api/v1/explore/plans?per_page=1&sort=price_asc')
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $cheap->id)->assertJsonPath('meta.total', 2);
        $this->getJson('/api/v1/explore/plans?per_page=1&sort=price_asc&page=2')
            ->assertOk()->assertJsonPath('data.0.id', $expensive->id);
    }

    public function test_gym_search_filters_group_classes_and_returns_real_price_floor(): void
    {
        $this->freezeTime();
        $gym = Gym::factory()->create(['name' => 'Arena Botanica', 'area' => 'Botanica', 'facilities' => ['Saună']]);
        MembershipPlan::factory()->for($gym)->create(['price_amount' => 90000, 'duration_days' => 90, 'currency' => 'MDL']);
        TrainingSession::factory()->for($gym)->create(['ends_at' => now()->addDay()]);
        Gym::factory()->create(['area' => 'Botanica', 'facilities' => ['Saună']]);

        $this->actingAs(User::factory()->create())->getJson('/api/v1/explore/gyms?'.http_build_query(['group_classes' => 1, 'areas' => ['Botanica'], 'q' => 'Arena', 'min_price' => 200, 'max_price' => 400]))
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $gym->id)
            ->assertJsonPath('data.0.min_price_per_30_days', 300)->assertJsonPath('data.0.plans_count', 1);
    }

    public function test_plan_locations_include_each_matching_gym_once_across_result_pages(): void
    {
        $first = Gym::factory()->create(['name' => 'Demo Botanica', 'latitude' => 46.9888, 'longitude' => 28.8668]);
        $second = Gym::factory()->create(['name' => 'Demo Centru', 'latitude' => 47.0245, 'longitude' => 28.8323]);
        $noLocation = Gym::factory()->create();
        $otherPlan = Gym::factory()->create(['latitude' => 47.0506, 'longitude' => 28.8564]);
        $plans = MembershipPlan::factory()->state(['category' => 'full_access', 'currency' => 'MDL']);
        $plans->count(2)->for($first)->create();
        $plans->for($second)->create();
        $plans->for($noLocation)->create();
        $plans->for($otherPlan)->create(['category' => 'weekend']);
        $query = http_build_query(['categories' => ['full_access'], 'per_page' => 1, 'page' => 2]);

        $response = $this->actingAs(User::factory()->create())->getJson('/api/v1/explore/locations/plans?'.$query);

        $response->assertOk()->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.id', $first->id)
            ->assertJsonPath('data.0.latitude', 46.9888)
            ->assertJsonPath('data.0.longitude', 28.8668)
            ->assertJsonPath('data.0.plans_count', 2)
            ->assertJsonPath('data.1.id', $second->id);
    }

    public function test_access_filter_checks_both_membership_cutoff_and_real_gym_hours(): void
    {
        $gym = Gym::factory()->create();
        GymOpeningHour::factory()->for($gym)->create(['day_of_week' => 1, 'opens_at' => '06:00:00', 'closes_at' => '23:00:00']);
        $full = MembershipPlan::factory()->for($gym)->create(['allowed_days' => [1], 'access_ends_at' => null, 'currency' => 'MDL']);
        MembershipPlan::factory()->for($gym)->create(['allowed_days' => [1], 'access_ends_at' => '17:00:00', 'currency' => 'MDL']);
        MembershipPlan::factory()->for($gym)->create(['allowed_days' => [2], 'access_ends_at' => null, 'currency' => 'MDL']);

        $this->actingAs(User::factory()->create())->getJson('/api/v1/explore/plans?'.http_build_query(['access' => ['evening']]))
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $full->id);
        $this->getJson('/api/v1/explore/plans?'.http_build_query(['access' => ['nonstop']]))->assertOk()->assertJsonCount(0, 'data');
    }

    #[TestWith(['sort=price_amount%20DESC%3B'])]
    #[TestWith(['min_price=500&max_price=100'])]
    #[TestWith(['per_page=101'])]
    #[TestWith(['categories%5B0%5D=invalid'])]
    public function test_invalid_exploration_filters_return_422(string $query): void
    {
        $this->actingAs(User::factory()->create())->getJson('/api/v1/explore/plans?'.$query)->assertUnprocessable();
    }

    public function test_maximum_price_without_minimum_is_valid_and_options_hide_inactive_gyms(): void
    {
        $gym = Gym::factory()->create(['area' => 'Botanica', 'facilities' => ['Saună']]);
        Gym::factory()->create(['is_active' => false, 'area' => 'Hidden']);
        $this->actingAs(User::factory()->create())->getJson('/api/v1/explore/plans?max_price=300')->assertOk();
        $this->getJson('/api/v1/explore/options')->assertOk()->assertJsonCount(1, 'data.gyms')
            ->assertJsonPath('data.gyms.0.id', $gym->id)->assertJsonPath('data.areas', ['Botanica']);
    }
}
