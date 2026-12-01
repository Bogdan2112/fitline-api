<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Gym;
use App\Models\TrainingSchedule;
use App\Models\TrainingSession;
use App\Models\User;
use Carbon\CarbonImmutable;
use Database\Seeders\TrainingScheduleSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Tests\TestCase;

class TrainingScheduleTest extends TestCase
{
    use DatabaseMigrations;

    public function test_schedule_belongs_to_gym_and_keeps_local_time_and_typed_fields(): void
    {
        $gym = Gym::factory()->create();

        $schedule = TrainingSchedule::factory()->for($gym)->create([
            'capacity' => null,
            'is_active' => false,
        ])->fresh();

        $this->assertSame($gym->id, $schedule->gym->id);
        $this->assertSame($schedule->id, $gym->trainingSchedules()->sole()->id);
        $this->assertSame(1, $schedule->day_of_week);
        $this->assertSame('18:00:00', $schedule->starts_at);
        $this->assertSame(50, $schedule->duration_minutes);
        $this->assertNull($schedule->capacity);
        $this->assertFalse($schedule->is_active);
        $this->assertDatabaseCount('training_sessions', 0);
    }

    public function test_changing_schedule_preserves_existing_session_and_booking(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-01 10:00:00', 'UTC'));
        $schedule = TrainingSchedule::factory()->create();
        $session = TrainingSession::factory()->for($schedule->gym)->for($schedule)->create([
            'name' => 'Spinning',
            'capacity' => 16,
        ]);
        $booking = Booking::factory()->for(User::factory())->for($session, 'trainingSession')->create();

        $schedule->update(['name' => 'Yoga', 'starts_at' => '19:00:00', 'capacity' => 10, 'is_active' => false]);

        $this->assertSame($schedule->id, $session->fresh()->trainingSchedule->id);
        $this->assertSame($session->id, $schedule->trainingSessions()->sole()->id);
        $this->assertDatabaseHas('training_sessions', [
            'id' => $session->id, 'name' => 'Spinning', 'capacity' => 16,
        ]);
        $this->assertModelExists($booking);
    }

    public function test_session_link_migration_preserves_preexisting_sessions_and_bookings(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-01 10:00:00', 'UTC'));
        $migration = require database_path('migrations/2026_12_01_083924_add_training_schedule_id_to_training_sessions_table.php');
        $migration->down();
        $session = TrainingSession::factory()->create();
        $booking = Booking::factory()->for(User::factory())->for($session, 'trainingSession')->create();

        $migration->up();

        $this->assertNull($session->fresh()->trainingSchedule);
        $this->assertModelExists($booking);
        $this->assertDatabaseHas('training_sessions', ['id' => $session->id, 'name' => $session->name]);
    }

    public function test_same_schedule_cannot_have_duplicate_sessions_at_same_time(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-01 10:00:00', 'UTC'));
        $schedule = TrainingSchedule::factory()->create();
        $session = TrainingSession::factory()->for($schedule->gym)->for($schedule)->create();

        $this->expectException(QueryException::class);

        $session->replicate()->save();
    }

    public function test_different_schedules_can_have_sessions_at_same_time(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-01 10:00:00', 'UTC'));
        $gym = Gym::factory()->create();
        $firstSchedule = TrainingSchedule::factory()->for($gym)->create();
        $secondSchedule = TrainingSchedule::factory()->for($gym)->create();

        TrainingSession::factory()->for($gym)->for($firstSchedule)->create();
        TrainingSession::factory()->for($gym)->for($secondSchedule)->create();

        $this->assertDatabaseCount('training_sessions', 2);
    }

    public function test_schedule_with_existing_session_cannot_be_deleted(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-01 10:00:00', 'UTC'));
        $schedule = TrainingSchedule::factory()->create();
        TrainingSession::factory()->for($schedule->gym)->for($schedule)->create();

        $this->expectException(QueryException::class);

        $schedule->delete();
    }

    public function test_demo_seeder_is_repeatable_and_only_creates_rules_for_active_demo_gyms(): void
    {
        $owner = User::factory()->create(['name' => 'Proprietar Fitline Demo']);
        $gym = Gym::factory()->for($owner, 'owner')->create();
        Gym::factory()->for($owner, 'owner')->create(['is_active' => false]);
        Gym::factory()->create();

        $this->seed(TrainingScheduleSeeder::class);
        $schedule = $gym->trainingSchedules()->sole();
        $schedule->update(['capacity' => 20, 'is_active' => false]);
        $this->seed(TrainingScheduleSeeder::class);

        $this->assertDatabaseCount('training_schedules', 1);
        $this->assertDatabaseHas('training_schedules', [
            'id' => $schedule->id,
            'gym_id' => $gym->id,
            'name' => 'Spinning',
            'day_of_week' => 1,
            'starts_at' => '18:00:00',
            'capacity' => 20,
            'is_active' => false,
        ]);
        $this->assertDatabaseCount('training_sessions', 0);
    }
}
