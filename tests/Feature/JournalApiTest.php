<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Week;
use App\Models\Workout;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class JournalApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_journal_requires_authentication(): void
    {
        $this->getJson('/api/v1/journal/weeks')->assertUnauthorized();
    }

    public function test_history_is_paginated_with_summaries_and_only_three_workout_previews(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-07 12:00:00', 'UTC'));
        $user = User::factory()->create();
        $week = Week::factory()->for($user)->create();
        Workout::factory()->count(5)->for($week)->create(['duration_seconds' => 600]);
        Week::factory()->count(7)->for($user)->create();
        Workout::factory()->for(Week::factory()->for(User::factory()))->create();

        $response = $this->actingAs($user)->getJson('/api/v1/journal/weeks?year=2026')->assertOk()
            ->assertJsonCount(6, 'data')->assertJsonPath('meta.total', 8)
            ->assertJsonPath('data.0.id', $week->id)->assertJsonPath('data.0.workouts_count', 5)
            ->assertJsonPath('data.0.duration_seconds', 3000)->assertJsonCount(3, 'data.0.workouts')
            ->assertJsonPath('data.0.is_current', true)->assertJsonPath('data.0.active_days', [1]);
        $this->assertArrayNotHasKey('exercises', $response->json('data.0.workouts.0'));
        $this->getJson('/api/v1/journal/weeks?year=2026&page=2')->assertOk()->assertJsonCount(2, 'data');
    }

    public function test_year_filter_preserves_empty_weeks_and_excludes_other_years_and_users(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-07 12:00:00', 'UTC'));
        $user = User::factory()->create();
        $old = Week::factory()->for($user)->create(['created_at' => '2025-05-01']);
        Workout::factory()->for($old)->create(['created_at' => '2025-05-01']);
        $empty = Week::factory()->for($user)->create();
        Week::factory()->for(User::factory())->create();

        $this->actingAs($user)->getJson('/api/v1/journal/weeks?year=2026')->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $empty->id)
            ->assertJsonPath('data.0.duration_seconds', null);
        $this->getJson('/api/v1/journal/weeks?year=2025')->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $old->id)->assertJsonPath('data.0.is_current', false);
        $this->getJson('/api/v1/journal/weeks?year=invalid')->assertUnprocessable();
    }

    public function test_past_week_stays_in_history_even_with_a_workout_added_this_week(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-11 12:00:00', 'Europe/Chisinau'));
        $user = User::factory()->create();
        $week = Week::factory()->for($user)->create(['created_at' => '2026-11-30 10:00:00']);
        Workout::factory()->for($week)->create(['created_at' => '2026-12-02 10:00:00']);
        Workout::factory()->for($week)->create(['created_at' => '2026-12-07 10:00:00']);

        $this->actingAs($user)->getJson('/api/v1/journal/weeks?year=2026')->assertOk()
            ->assertJsonPath('data.0.starts_on', '2026-11-30')
            ->assertJsonPath('data.0.ends_on', '2026-12-06')
            ->assertJsonPath('data.0.workouts_count', 2)
            ->assertJsonPath('data.0.is_current', false);
    }

    public function test_week_ends_at_monday_midnight_in_chisinau(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-06 21:59:59', 'UTC'));
        $user = User::factory()->create();
        $week = Week::factory()->for($user)->create(['created_at' => '2026-11-30 10:00:00']);
        Workout::factory()->for($week)->create(['created_at' => '2026-12-06 21:59:59']);

        $this->actingAs($user)->getJson('/api/v1/journal/weeks?year=2026')->assertOk()
            ->assertJsonPath('data.0.is_current', true);

        $this->travelTo(CarbonImmutable::parse('2026-12-06 22:00:00', 'UTC'));

        $this->getJson('/api/v1/journal/weeks?year=2026')->assertOk()
            ->assertJsonPath('data.0.is_current', false);
    }

    public function test_empty_week_is_current_only_during_its_calendar_week(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-11 12:00:00', 'Europe/Chisinau'));
        $user = User::factory()->create();
        Week::factory()->for($user)->create(['created_at' => '2026-12-07 10:00:00']);
        Week::factory()->for($user)->create(['created_at' => '2026-11-30 10:00:00']);
        Week::factory()->for($user)->create(['created_at' => '2026-12-14 10:00:00']);

        $this->actingAs($user)->getJson('/api/v1/journal/weeks?year=2026')->assertOk()
            ->assertJsonPath('data.0.is_current', false)
            ->assertJsonPath('data.1.is_current', true)
            ->assertJsonPath('data.1.active_days', [])
            ->assertJsonPath('data.2.is_current', false);
    }

    public function test_current_week_is_not_created_until_the_user_names_and_starts_it(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-10 12:00:00', 'Europe/Chisinau'));
        $user = User::factory()->create();
        Week::factory()->for($user)->create(['created_at' => '2026-12-02 10:00:00']);

        $this->actingAs($user)->getJson('/api/v1/journal/weeks?year=2026')->assertOk()
            ->assertJsonPath('meta.current_week', null);
        $this->assertDatabaseCount('weeks', 1);

        $this->postJson('/api/v1/weeks', ['name' => 'Revenire la sală'])->assertCreated();

        $this->getJson('/api/v1/journal/weeks?year=2026')->assertOk()
            ->assertJsonPath('meta.current_week.name', 'Revenire la sală')
            ->assertJsonPath('meta.current_week.starts_on', '2026-12-07')
            ->assertJsonPath('meta.current_week.ends_on', '2026-12-13')
            ->assertJsonPath('meta.current_week.workouts_count', 0)
            ->assertJsonPath('meta.current_week.active_days', [])
            ->assertJsonPath('meta.current_week.is_current', true);
        $this->assertDatabaseHas('weeks', ['user_id' => $user->id, 'name' => 'Revenire la sală']);
    }

    public function test_first_workout_in_a_later_week_does_not_change_the_original_week_dates(): void
    {
        $this->travelTo(CarbonImmutable::parse('2027-01-04 12:00:00', 'Europe/Chisinau'));
        $user = User::factory()->create();
        $week = Week::factory()->for($user)->create(['created_at' => '2026-12-31 10:00:00']);
        Workout::factory()->for($week)->create();

        $this->actingAs($user)->getJson('/api/v1/journal/weeks?year=2026')->assertOk()
            ->assertJsonPath('data.0.starts_on', '2026-12-28')
            ->assertJsonPath('data.0.ends_on', '2027-01-03')
            ->assertJsonPath('data.0.is_current', false)
            ->assertJsonPath('meta.current_week', null);
        $this->getJson('/api/v1/journal/weeks?year=2027')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_current_week_and_active_days_are_available_on_every_history_page(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-13 23:59:59', 'Europe/Chisinau'));
        $user = User::factory()->create();
        $current = Week::factory()->for($user)->create(['created_at' => '2026-12-06 22:00:00']);
        Week::factory()->for($user)->create(['created_at' => '2026-11-30 10:00:00']);
        Week::factory()->for(User::factory())->create();
        Workout::factory()->for($current)->create(['created_at' => '2026-12-06 21:59:59']);
        Workout::factory()->for($current)->create(['created_at' => '2026-12-06 22:00:00']);
        Workout::factory()->for($current)->create(['created_at' => '2026-12-08 22:00:00']);
        Workout::factory()->for($current)->create(['created_at' => '2026-12-13 21:59:59']);
        Workout::factory()->for($current)->create(['created_at' => '2026-12-13 22:00:00']);

        $this->actingAs($user)->getJson('/api/v1/journal/weeks?year=2026&per_page=1&page=2')->assertOk()
            ->assertJsonPath('meta.current_week.id', $current->id)
            ->assertJsonPath('meta.current_week.active_days', [1, 3, 7]);
        $this->getJson('/api/v1/journal/weeks?year=2025')->assertOk()
            ->assertJsonCount(0, 'data')->assertJsonPath('meta.current_week.id', $current->id);
    }
}
