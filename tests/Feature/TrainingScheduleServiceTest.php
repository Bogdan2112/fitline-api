<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Gym;
use App\Models\Trainer;
use App\Models\TrainingSchedule;
use App\Models\TrainingSession;
use App\Models\User;
use App\Services\TrainingScheduleService;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class TrainingScheduleServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_generated_sessions_keep_the_rules_trainer(): void
    {
        $trainer = Trainer::factory()->create();
        $schedule = TrainingSchedule::factory()->for($trainer->gym)->for($trainer)->create();

        app(TrainingScheduleService::class)->generateForWeek($trainer->gym, CarbonImmutable::parse('2026-12-07', $trainer->gym->timezone));

        $session = $schedule->trainingSessions()->sole();
        $this->assertSame($trainer->id, $session->trainer_id);
        $this->assertSame($trainer->gym_id, $session->gym_id);
    }

    public function test_generation_rejects_a_trainer_from_another_gym(): void
    {
        $trainer = Trainer::factory()->create();
        $schedule = TrainingSchedule::factory()->for($trainer)->create();
        $this->expectException(ValidationException::class);

        app(TrainingScheduleService::class)->generateForWeek($schedule->gym, CarbonImmutable::parse('2026-12-07', $schedule->gym->timezone));
    }

    public function test_generation_rejects_an_inactive_trainer(): void
    {
        $trainer = Trainer::factory()->create(['is_active' => false]);
        $schedule = TrainingSchedule::factory()->for($trainer->gym)->for($trainer)->create();
        $this->expectException(ValidationException::class);

        app(TrainingScheduleService::class)->generateForWeek($schedule->gym, CarbonImmutable::parse('2026-12-07', $schedule->gym->timezone));
    }

    public function test_generates_only_selected_gyms_active_rules_with_local_dates_stored_in_utc(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-01 10:00:00', 'UTC'));
        $gym = Gym::factory()->create(['timezone' => 'Europe/Chisinau']);
        $wednesday = TrainingSchedule::factory()->for($gym)->create([
            'day_of_week' => 3, 'starts_at' => '18:00:00', 'duration_minutes' => 50,
        ]);
        $sunday = TrainingSchedule::factory()->for($gym)->create([
            'day_of_week' => 7, 'starts_at' => '10:00:00', 'duration_minutes' => 60, 'capacity' => null,
        ]);
        TrainingSchedule::factory()->for($gym)->create(['is_active' => false]);
        TrainingSchedule::factory()->create();
        $weekStart = CarbonImmutable::parse('2026-12-07', 'Europe/Chisinau');

        $createdCount = app(TrainingScheduleService::class)->generateForWeek($gym, $weekStart);

        $this->assertSame(2, $createdCount);
        $this->assertDatabaseCount('training_sessions', 2);
        $this->assertDatabaseHas('training_sessions', [
            'training_schedule_id' => $wednesday->id,
            'gym_id' => $gym->id,
            'name' => $wednesday->name,
            'description' => $wednesday->description,
            'starts_at' => '2026-12-09 16:00:00',
            'ends_at' => '2026-12-09 16:50:00',
            'capacity' => 16,
        ]);
        $this->assertDatabaseHas('training_sessions', [
            'training_schedule_id' => $sunday->id,
            'gym_id' => $gym->id,
            'starts_at' => '2026-12-13 08:00:00',
            'ends_at' => '2026-12-13 09:00:00',
            'capacity' => null,
        ]);
        $this->assertSame('2026-12-07 00:00:00', $weekStart->format('Y-m-d H:i:s'));
    }

    public function test_rerunning_preserves_existing_session_and_applies_rule_changes_to_following_week(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-01 10:00:00', 'UTC'));
        $schedule = TrainingSchedule::factory()->create();
        $weekStart = CarbonImmutable::parse('2026-12-07', $schedule->gym->timezone);
        $service = app(TrainingScheduleService::class);
        $service->generateForWeek($schedule->gym, $weekStart);
        $session = TrainingSession::query()->sole();
        $booking = Booking::factory()->for(User::factory())->for($session, 'trainingSession')->create();
        $schedule->update(['name' => 'Yoga', 'capacity' => 10, 'day_of_week' => 3, 'starts_at' => '19:00:00']);

        $createdCount = $service->generateForWeek($schedule->gym, $weekStart);

        $this->assertSame(0, $createdCount);
        $this->assertDatabaseCount('training_sessions', 1);
        $this->assertDatabaseHas('training_sessions', ['id' => $session->id, 'name' => 'Spinning', 'capacity' => 16]);
        $this->assertModelExists($booking);
        $this->assertSame(1, $service->generateForWeek($schedule->gym, $weekStart->addWeek()));
        $this->assertDatabaseHas('training_sessions', [
            'training_schedule_id' => $schedule->id,
            'starts_at' => '2026-12-16 17:00:00',
            'name' => 'Yoga',
            'capacity' => 10,
        ]);
    }

    public function test_gym_without_active_rules_generates_no_sessions(): void
    {
        $gym = Gym::factory()->create();
        TrainingSchedule::factory()->for($gym)->create(['is_active' => false]);

        $createdCount = app(TrainingScheduleService::class)->generateForWeek(
            $gym,
            CarbonImmutable::parse('2026-12-07', $gym->timezone),
        );

        $this->assertSame(0, $createdCount);
        $this->assertDatabaseCount('training_sessions', 0);
    }

    public function test_inactive_gym_is_rechecked_from_database_and_generates_no_sessions(): void
    {
        $gym = Gym::factory()->create();
        TrainingSchedule::factory()->for($gym)->create();
        Gym::query()->whereKey($gym->id)->update(['is_active' => false]);

        $createdCount = app(TrainingScheduleService::class)->generateForWeek(
            $gym,
            CarbonImmutable::parse('2026-12-07', $gym->timezone),
        );

        $this->assertSame(0, $createdCount);
        $this->assertDatabaseCount('training_sessions', 0);
    }

    public function test_rerunning_completes_missing_rules_and_keeps_cancelled_sessions(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-01 10:00:00', 'UTC'));
        $schedule = TrainingSchedule::factory()->create();
        $weekStart = CarbonImmutable::parse('2026-12-07', $schedule->gym->timezone);
        $service = app(TrainingScheduleService::class);
        $service->generateForWeek($schedule->gym, $weekStart);
        $session = TrainingSession::query()->sole();
        $session->update(['cancelled_at' => now()]);
        $additionalSchedule = TrainingSchedule::factory()->for($schedule->gym)->create(['day_of_week' => 2]);

        $createdCount = $service->generateForWeek($schedule->gym, $weekStart);

        $this->assertSame(1, $createdCount);
        $this->assertDatabaseCount('training_sessions', 2);
        $this->assertNotNull($session->fresh()->cancelled_at);
        $this->assertDatabaseHas('training_sessions', ['training_schedule_id' => $additionalSchedule->id]);
    }

    /** @param array<string, int|string> $attributes */
    #[DataProvider('invalidSchedules')]
    public function test_invalid_rule_rolls_back_generation(array $attributes, string $field): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-01 10:00:00', 'UTC'));
        $gym = Gym::factory()->create();
        TrainingSchedule::factory()->for($gym)->create();
        TrainingSchedule::factory()->for($gym)->create(array_merge(['day_of_week' => 3], $attributes));

        try {
            app(TrainingScheduleService::class)->generateForWeek(
                $gym,
                CarbonImmutable::parse('2026-12-07', $gym->timezone),
            );
            $this->fail('An invalid schedule must stop generation.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey($field, $exception->errors());
        }

        $this->assertDatabaseCount('training_sessions', 0);
    }

    /** @return array<string, array{array<string, int|string>, string}> */
    public static function invalidSchedules(): array
    {
        return [
            'day outside week' => [['day_of_week' => 8], 'day_of_week'],
            'invalid time' => [['starts_at' => '25:00:00'], 'starts_at'],
            'zero duration' => [['duration_minutes' => 0], 'duration_minutes'],
            'zero capacity' => [['capacity' => 0], 'capacity'],
        ];
    }

    #[DataProvider('daylightSavingWeeks')]
    public function test_local_week_and_session_times_respect_daylight_saving(string $week, string $startsAt): void
    {
        $gym = Gym::factory()->create(['timezone' => 'Europe/Chisinau']);
        $schedule = TrainingSchedule::factory()->for($gym)->create(['day_of_week' => 7, 'starts_at' => '10:00:00']);

        $createdCount = app(TrainingScheduleService::class)->generateForWeek(
            $gym,
            CarbonImmutable::parse($week, $gym->timezone),
        );

        $this->assertSame(1, $createdCount);
        $this->assertDatabaseHas('training_sessions', ['training_schedule_id' => $schedule->id, 'starts_at' => $startsAt]);
    }

    /** @return array<string, array{string, string}> */
    public static function daylightSavingWeeks(): array
    {
        return [
            'spring transition' => ['2026-03-23', '2026-03-29 07:00:00'],
            'autumn transition' => ['2026-10-19', '2026-10-25 08:00:00'],
        ];
    }

    public function test_nonexistent_local_time_rolls_back_generation(): void
    {
        $gym = Gym::factory()->create(['timezone' => 'Europe/Berlin']);
        TrainingSchedule::factory()->for($gym)->create();
        TrainingSchedule::factory()->for($gym)->create(['day_of_week' => 7, 'starts_at' => '02:30:00']);

        try {
            app(TrainingScheduleService::class)->generateForWeek(
                $gym,
                CarbonImmutable::parse('2026-03-23', $gym->timezone),
            );
            $this->fail('A nonexistent local time must stop generation.');
        } catch (ValidationException $exception) {
            $this->assertSame('Ora regulii nu există în fusul sălii pentru data aleasă.', $exception->errors()['starts_at'][0]);
        }

        $this->assertDatabaseCount('training_sessions', 0);
    }

    public function test_duration_remains_elapsed_minutes_across_daylight_saving_transition(): void
    {
        $gym = Gym::factory()->create(['timezone' => 'Europe/Berlin']);
        $schedule = TrainingSchedule::factory()->for($gym)->create([
            'day_of_week' => 7, 'starts_at' => '01:50:00', 'duration_minutes' => 50,
        ]);

        app(TrainingScheduleService::class)->generateForWeek(
            $gym,
            CarbonImmutable::parse('2026-03-23', $gym->timezone),
        );

        $this->assertDatabaseHas('training_sessions', [
            'training_schedule_id' => $schedule->id,
            'starts_at' => '2026-03-29 00:50:00',
            'ends_at' => '2026-03-29 01:40:00',
        ]);
    }
}
