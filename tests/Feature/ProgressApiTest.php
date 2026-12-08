<?php

namespace Tests\Feature;

use App\Models\Exercise;
use App\Models\Set;
use App\Models\User;
use App\Models\Week;
use App\Models\Workout;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProgressApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_progress_requires_authentication(): void
    {
        $this->getJson('/api/v1/progress')->assertUnauthorized();
    }

    public function test_progress_returns_only_own_past_year_with_real_sets_volume_and_nullable_duration(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-07 12:00:00', 'UTC'));
        $user = User::factory()->create();
        $week = Week::factory()->for($user)->create();
        $workout = Workout::factory()->for($week)->create(['created_at' => now()->subDays(10), 'duration_seconds' => 2700]);
        $exercise = Exercise::factory()->for($workout)->create(['name' => 'Împins la bancă']);
        Set::factory()->for($exercise)->create(['kg' => 60, 'reps' => 8]);
        Set::factory()->for($exercise)->create(['kg' => 55, 'reps' => 10]);
        $withoutDuration = Workout::factory()->for($week)->create();
        Workout::factory()->for($week)->create(['created_at' => now()->subDays(366)]);
        Workout::factory()->for($week)->create(['created_at' => now()->addDay()]);
        Workout::factory()->for(Week::factory()->for(User::factory()))->create();

        $this->actingAs($user)->getJson('/api/v1/progress')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.id', $workout->id)
            ->assertJsonPath('data.0.volume', 1030)
            ->assertJsonPath('data.0.duration_seconds', 2700)
            ->assertJsonPath('data.0.week.id', $week->id)
            ->assertJsonPath('data.0.exercises.0.name', 'Împins la bancă')
            ->assertJsonCount(2, 'data.0.exercises.0.sets')
            ->assertJsonPath('data.1.id', $withoutDuration->id)
            ->assertJsonPath('data.1.duration_seconds', null);
    }

    public function test_user_without_workouts_has_empty_progress(): void
    {
        $this->actingAs(User::factory()->create())->getJson('/api/v1/progress')
            ->assertOk()->assertExactJson(['data' => []]);
    }

    public function test_history_includes_data_needed_by_six_month_and_year_charts(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-08 12:00:00', 'UTC'));
        $user = User::factory()->create();
        $week = Week::factory()->for($user)->create();
        $older = Workout::factory()->for($week)->create(['created_at' => '2026-02-01 10:00:00', 'duration_seconds' => null]);
        $recent = Workout::factory()->for($week)->create(['created_at' => '2026-07-01 10:00:00', 'duration_seconds' => 3600]);

        $this->actingAs($user)->getJson('/api/v1/progress')->assertOk()
            ->assertJsonPath('data.*.id', [$older->id, $recent->id])
            ->assertJsonPath('data.0.duration_seconds', null)
            ->assertJsonPath('data.1.duration_seconds', 3600);
    }
}
