<?php

namespace Tests\Feature;

use App\Models\Gym;
use App\Models\GymOpeningHour;
use App\Models\GymPhoto;
use App\Models\MembershipPlan;
use App\Models\TrainingSession;
use App\Models\User;
use Database\Seeders\ExploreDemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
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
        GymPhoto::factory()->for($first)->create(['path' => 'gyms/demo/fitness.jpg']);
        GymOpeningHour::factory()->for($first)->create(['day_of_week' => 2, 'opens_at' => '07:00', 'closes_at' => '22:00']);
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
            ->assertJsonPath('data.0.city', 'Chișinău')
            ->assertJsonPath('data.0.timezone', 'Europe/Chisinau')
            ->assertJsonPath('data.0.opening_hours.0.closes_at', '22:00')
            ->assertJsonPath('data.0.photo_url', Storage::disk('public')->url('gyms/demo/fitness.jpg'))
            ->assertJsonPath('data.1.photo_url', null)
            ->assertJsonPath('data.1.id', $second->id);
    }

    public function test_part_time_search_and_gym_selection_keep_the_same_matching_offers_on_the_map_and_in_the_list(): void
    {
        $first = Gym::factory()->create(['name' => 'Sala A', 'latitude' => 47.02, 'longitude' => 28.83]);
        $second = Gym::factory()->create(['name' => 'Sala B', 'latitude' => 47.05, 'longitude' => 28.85]);
        $match = MembershipPlan::factory()->for($first)->create(['name' => 'Part Time', 'category' => 'part_time', 'price_amount' => 40000, 'duration_days' => 30, 'currency' => 'MDL']);
        MembershipPlan::factory()->for($first)->create(['category' => 'full_access', 'price_amount' => 40000, 'duration_days' => 30, 'currency' => 'MDL']);
        MembershipPlan::factory()->for($first)->create(['category' => 'part_time', 'price_amount' => 90000, 'duration_days' => 90, 'currency' => 'MDL']);
        MembershipPlan::factory()->for($second)->create(['name' => 'Part Time', 'category' => 'part_time', 'price_amount' => 35000, 'duration_days' => 30, 'currency' => 'MDL']);
        $filters = ['categories' => ['part_time'], 'duration_days' => 30, 'min_price' => 300, 'max_price' => 450, 'q' => 'Part Time'];
        $this->actingAs(User::factory()->create());

        $this->getJson('/api/v1/explore/plans?'.http_build_query($filters))
            ->assertOk()->assertJsonCount(2, 'data');
        $this->getJson('/api/v1/explore/locations/plans?'.http_build_query($filters))
            ->assertOk()->assertJsonCount(2, 'data')->assertJsonPath('data.0.plans_count', 1);
        $filters['gym_ids'] = [$first->id];
        $this->getJson('/api/v1/explore/plans?'.http_build_query($filters))
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $match->id);
        $this->getJson('/api/v1/explore/locations/plans?'.http_build_query($filters))
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $first->id)->assertJsonPath('data.0.plans_count', 1);
    }

    public function test_gym_map_locations_follow_filters_and_exclude_missing_coordinates_and_inactive_gyms(): void
    {
        $match = Gym::factory()->create(['area' => 'Centru', 'latitude' => 47.0245, 'longitude' => 28.8323]);
        Gym::factory()->create(['area' => 'Botanica', 'latitude' => 46.9888, 'longitude' => 28.8668]);
        Gym::factory()->create(['area' => 'Centru']);
        Gym::factory()->create(['area' => 'Centru', 'is_active' => false, 'latitude' => 47.03, 'longitude' => 28.84]);
        $this->actingAs(User::factory()->create());

        $this->getJson('/api/v1/explore/locations/gyms?'.http_build_query(['areas' => ['Centru']]))
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $match->id);
        $this->getJson('/api/v1/explore/locations/gyms?q=NoSuchGym')
            ->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_seeded_map_locations_show_photos_and_weekly_opening_hours(): void
    {
        $storage = Storage::fake('public');
        $this->seed(ExploreDemoSeeder::class);
        $this->actingAs(User::factory()->create());

        $response = $this->getJson('/api/v1/explore/locations/plans');

        $response->assertOk()->assertJsonCount(5, 'data');
        $storage->assertExists(['gyms/demo/reception.jpg', 'gyms/demo/fitness.jpg', 'gyms/demo/exterior.jpg']);
        foreach (array_keys($response->json('data')) as $index) {
            $response
                ->assertJsonCount(7, "data.{$index}.opening_hours")
                ->assertJsonPath("data.{$index}.opening_hours.0.opens_at", '07:00')
                ->assertJsonPath("data.{$index}.photo_url", Storage::disk('public')->url('gyms/demo/reception.jpg'));
        }
    }

    public function test_seeded_map_gym_details_show_recurring_classes_without_duplicates(): void
    {
        Storage::fake('public');
        $this->seed(ExploreDemoSeeder::class);
        $this->seed(ExploreDemoSeeder::class);
        $gyms = Gym::query()->get();
        $this->actingAs(User::factory()->create());

        $weeklySchedules = $gyms->map(function (Gym $gym): array {
            $schedule = $this->getJson("/api/v1/gyms/{$gym->id}")
                ->assertOk()->assertJsonCount(21, 'data.weekly_schedule')->json('data.weekly_schedule');
            $this->assertSame(array_fill(1, 7, 3), array_count_values(array_column($schedule, 'day_of_week')));
            $this->assertContains(['name' => 'HIIT & Conditioning', 'day_of_week' => 5, 'starts_at' => '18:00'],
                array_map(fn (array $class): array => array_intersect_key($class, array_flip(['name', 'day_of_week', 'starts_at'])), $schedule));

            return array_column($schedule, 'starts_at');
        });

        $this->assertCount(5, $weeklySchedules->unique());
    }

    public function test_seeded_map_gyms_offer_multiple_plan_categories_and_durations(): void
    {
        Storage::fake('public');
        $this->seed(ExploreDemoSeeder::class);
        $this->seed(ExploreDemoSeeder::class);
        $this->actingAs(User::factory()->create());

        foreach (Gym::query()->get() as $gym) {
            $plans = $this->getJson("/api/v1/gyms/{$gym->id}/membership-plans?per_page=20")
                ->assertOk()->assertJsonCount(13, 'data')->json('data');

            $this->assertContains('Full Access — 1 lună', array_column($plans, 'name'));
            $this->assertContains('Weekend — 12 luni', array_column($plans, 'name'));
            $this->assertSame([30, 90, 180, 360], collect($plans)->pluck('duration_days')->unique()->sort()->values()->all());
            $this->assertSame(['full_access' => 5, 'part_time' => 4, 'weekend' => 4], $gym->membershipPlans()->pluck('category')->countBy()->sortKeys()->all());
        }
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
