<?php

namespace Tests\Feature;

use App\Models\Exercise;
use App\Models\Set;
use App\Models\User;
use App\Models\Week;
use App\Models\Workout;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class CardioExerciseTest extends TestCase
{
    use RefreshDatabase;

    public function test_cardio_saves_name_and_duration_and_can_be_edited_without_strength_sets(): void
    {
        $this->freezeTime();
        $user = User::factory()->create();
        $workout = Workout::factory()->for(Week::factory()->for($user))->create();

        $response = $this->actingAs($user)->postJson('/api/v1/workouts/'.$workout->id.'/exercises', ['name' => 'Alergare', 'kind' => 'cardio', 'duration_seconds' => 1200])
            ->assertCreated()->assertJsonPath('kind', 'cardio')->assertJsonPath('duration_seconds', 1200);
        $id = $response->json('id');
        $this->putJson('/api/v1/exercises/'.$id, ['name' => 'Bandă', 'duration_seconds' => 1500])
            ->assertOk()->assertJsonPath('duration_seconds', 1500);
        $this->getJson('/api/v1/workouts/'.$workout->id)->assertOk()->assertJsonPath('volume', 0);
        $this->getJson('/api/v1/progress')->assertOk()
            ->assertJsonPath('data.0.exercises.0.kind', 'cardio')
            ->assertJsonPath('data.0.exercises.0.duration_seconds', 1500);
        $this->postJson('/api/v1/exercises/'.$id.'/sets', ['kg' => 50, 'reps' => 10])->assertUnprocessable();
        $this->assertDatabaseEmpty('sets');
    }

    #[TestWith([null])]
    #[TestWith([0])]
    #[TestWith([-60])]
    #[TestWith([1.5])]
    #[TestWith([86401])]
    public function test_cardio_rejects_invalid_duration(?float $seconds): void
    {
        $user = User::factory()->create();
        $workout = Workout::factory()->for(Week::factory()->for($user))->create();

        $this->actingAs($user)->postJson('/api/v1/workouts/'.$workout->id.'/exercises', ['name' => 'Cardio', 'kind' => 'cardio', 'duration_seconds' => $seconds])
            ->assertUnprocessable()->assertJsonValidationErrors('duration_seconds');
        $this->assertDatabaseEmpty('exercises');
    }

    public function test_strength_exercises_keep_existing_behavior_and_cannot_receive_cardio_duration(): void
    {
        $user = User::factory()->create();
        $workout = Workout::factory()->for(Week::factory()->for($user))->create();
        $exercise = Exercise::factory()->for($workout)->create();
        Set::factory()->for($exercise)->create();

        $this->actingAs($user)->postJson('/api/v1/workouts/'.$workout->id.'/exercises', ['name' => 'Bench', 'duration_seconds' => 500])
            ->assertUnprocessable();
        $this->putJson('/api/v1/exercises/'.$exercise->id, ['name' => 'Bench', 'kind' => 'cardio', 'duration_seconds' => 500])
            ->assertUnprocessable()->assertJsonValidationErrors('kind');
        $this->putJson('/api/v1/exercises/'.$exercise->id, ['name' => 'Bench'])->assertOk()->assertJsonPath('kind', 'strength');
    }

    public function test_cardio_cannot_be_written_to_another_users_workout(): void
    {
        $user = User::factory()->create();
        $workout = Workout::factory()->for(Week::factory()->for(User::factory()))->create();
        $exercise = Exercise::factory()->for($workout)->create(['kind' => 'cardio', 'duration_seconds' => 600]);

        $this->actingAs($user)->postJson('/api/v1/workouts/'.$workout->id.'/exercises', ['name' => 'Cardio', 'kind' => 'cardio', 'duration_seconds' => 600])->assertForbidden();
        $this->putJson('/api/v1/exercises/'.$exercise->id, ['name' => 'Changed', 'duration_seconds' => 900])->assertForbidden();
        $this->assertSame(600, $exercise->fresh()->duration_seconds);
    }
}
