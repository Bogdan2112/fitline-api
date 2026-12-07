<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Week;
use App\Models\Workout;
use Carbon\CarbonImmutable;
use Database\Seeders\WorkoutHistoryDemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WorkoutHistoryDemoSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seed_creates_historical_demo_data_only_for_demo_member_and_is_repeatable(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-07 12:00:00', 'UTC'));
        $user = User::factory()->create(['email' => 'member@fitline.example']);
        $unrelatedUser = User::factory()->create();
        $existingWorkout = Workout::factory()->for(Week::factory()->for($user))->create(['name' => 'Personal workout']);

        $this->seed(WorkoutHistoryDemoSeeder::class);
        $firstDemo = Workout::query()->where('name', 'like', '% · Demo')->oldest()->firstOrFail();
        $firstDemo->forceFill(['duration_seconds' => 1234])->save();
        $this->seed(WorkoutHistoryDemoSeeder::class);

        $this->assertDatabaseCount('workouts', 35);
        $this->assertDatabaseCount('exercises', 102);
        $this->assertDatabaseCount('sets', 306);
        $this->assertSame(0, $unrelatedUser->weeks()->count());
        $this->assertModelExists($existingWorkout);
        $this->assertSame(1234, $firstDemo->fresh()->duration_seconds);
        $this->assertSame('2026-09-21', $firstDemo->created_at->toDateString());
        $this->assertSame(0, Workout::query()->where('created_at', '>', now())->count());
        $this->actingAs($user)->getJson('/api/v1/progress')
            ->assertOk()->assertJsonCount(35, 'data');
    }
}
