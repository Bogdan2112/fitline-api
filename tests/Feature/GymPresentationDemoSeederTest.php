<?php

namespace Tests\Feature;

use App\Models\Gym;
use App\Models\TrainingSchedule;
use App\Models\TrainingSession;
use App\Models\User;
use Database\Seeders\GymPresentationDemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GymPresentationDemoSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_rules_follow_local_times_without_duplicating_sessions_or_overwriting_existing_rules(): void
    {
        $owner = User::factory()->create(['name' => 'Proprietar Fitline Demo']);
        $gym = Gym::factory()->for($owner, 'owner')->create(['timezone' => 'Europe/Chisinau']);
        $existing = TrainingSchedule::factory()->for($gym)->create(['name' => 'Yoga', 'day_of_week' => 1, 'starts_at' => '07:30:00', 'capacity' => 9, 'is_active' => false]);
        $first = TrainingSession::factory()->for($gym)->create(['name' => 'Yoga', 'starts_at' => '2026-12-07 05:30:00', 'ends_at' => '2026-12-07 06:20:00']);
        $second = TrainingSession::factory()->for($gym)->create(['name' => 'Yoga', 'starts_at' => '2026-12-14 05:30:00', 'ends_at' => '2026-12-14 06:20:00']);
        $pilates = TrainingSession::factory()->for($gym)->create(['name' => 'Pilates', 'starts_at' => '2026-12-08 10:00:00', 'ends_at' => '2026-12-08 10:45:00']);
        $cancelled = TrainingSession::factory()->for($gym)->create(['name' => 'Cancelled class', 'cancelled_at' => '2026-12-01 10:00:00']);
        $foreign = TrainingSession::factory()->create();
        $inactiveGym = Gym::factory()->for($owner, 'owner')->create(['is_active' => false]);
        $inactive = TrainingSession::factory()->for($inactiveGym)->create();

        $this->seed(GymPresentationDemoSeeder::class);
        $this->seed(GymPresentationDemoSeeder::class);

        $this->assertDatabaseCount('training_schedules', 2);
        $this->assertDatabaseCount('training_sessions', 6);
        $this->assertSame($existing->id, $first->fresh()->training_schedule_id);
        $this->assertSame($existing->id, $second->fresh()->training_schedule_id);
        $this->assertDatabaseHas('training_schedules', ['id' => $existing->id, 'is_active' => false, 'capacity' => 9]);
        $this->assertDatabaseHas('training_schedules', ['id' => $pilates->fresh()->training_schedule_id, 'day_of_week' => 2, 'starts_at' => '12:00:00', 'duration_minutes' => 45]);
        $this->assertNull($foreign->fresh()->training_schedule_id);
        $this->assertNull($inactive->fresh()->training_schedule_id);
        $this->assertNull($cancelled->fresh()->training_schedule_id);
    }
}
