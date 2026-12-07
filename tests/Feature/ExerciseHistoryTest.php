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

class ExerciseHistoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_previous_sets_use_latest_earlier_own_session_and_exclude_other_users_and_future_workouts(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-07 12:00:00', 'UTC'));
        $user = User::factory()->create();
        $week = Week::factory()->for($user)->create();
        $current = Exercise::factory()->for(Workout::factory()->for($week)->state(['created_at' => now()]))->create(['name' => 'Bench']);
        $previous = Exercise::factory()->for(Workout::factory()->for($week)->state(['created_at' => now()->subDays(2)]))->create(['name' => 'Bench']);
        Set::factory()->for($previous)->create(['kg' => 60, 'reps' => 8]);
        $old = Exercise::factory()->for(Workout::factory()->for($week)->state(['created_at' => now()->subWeek()]))->create(['name' => 'Bench']);
        Set::factory()->for($old)->create(['kg' => 50, 'reps' => 10]);
        $future = Exercise::factory()->for(Workout::factory()->for($week)->state(['created_at' => now()->addDay()]))->create(['name' => 'Bench']);
        Set::factory()->for($future)->create(['kg' => 100, 'reps' => 10]);
        $other = Exercise::factory()->for(Workout::factory()->for(Week::factory()->for(User::factory())))->create(['name' => 'Bench']);
        Set::factory()->for($other)->create(['kg' => 200, 'reps' => 10]);

        $this->actingAs($user)->getJson('/api/v1/exercises/'.$current->id.'/previous')->assertOk()
            ->assertJsonCount(1, 'data.sets')->assertJsonPath('data.sets.0.kg', 60)
            ->assertJsonPath('data.sets.0.reps', 8)->assertJsonPath('data.performed_at', now()->subDays(2)->toISOString());
    }

    public function test_same_timestamp_uses_earlier_workout_id_and_excludes_current_workout(): void
    {
        $this->freezeTime();
        $user = User::factory()->create();
        $week = Week::factory()->for($user)->create();
        $old = Exercise::factory()->for(Workout::factory()->for($week))->create(['name' => 'Squat']);
        Set::factory()->for($old)->create(['kg' => 80, 'reps' => 5]);
        $current = Exercise::factory()->for(Workout::factory()->for($week))->create(['name' => 'Squat']);
        Set::factory()->for($current)->create(['kg' => 90, 'reps' => 5]);

        $this->actingAs($user)->getJson('/api/v1/exercises/'.$current->id.'/previous')->assertOk()->assertJsonPath('data.sets.0.kg', 80);
    }

    public function test_first_session_has_no_fabricated_previous_values_and_foreign_session_is_forbidden(): void
    {
        $user = User::factory()->create();
        $exercise = Exercise::factory()->for(Workout::factory()->for(Week::factory()->for($user)))->create();
        $this->getJson('/api/v1/exercises/'.$exercise->id.'/previous')->assertUnauthorized();
        $this->actingAs($user)->getJson('/api/v1/exercises/'.$exercise->id.'/previous')->assertOk()->assertExactJson(['data' => null]);
        $this->actingAs(User::factory()->create())->getJson('/api/v1/exercises/'.$exercise->id.'/previous')->assertForbidden();
    }
}
