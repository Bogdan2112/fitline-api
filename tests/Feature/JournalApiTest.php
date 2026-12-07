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
}
