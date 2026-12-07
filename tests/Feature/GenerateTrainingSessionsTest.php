<?php

namespace Tests\Feature;

use App\Models\Gym;
use App\Models\TrainingSchedule;
use App\Models\TrainingSession;
use Carbon\CarbonImmutable;
use Illuminate\Console\Scheduling\Event;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\TestCase;

class GenerateTrainingSessionsTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array<string, array{string, string, list<string>}>
     */
    public static function dueWeeks(): array
    {
        return [
            'Thursday before local midnight' => ['2026-12-03 21:59:59', 'Europe/Chisinau', ['2026-11-30 16:00:00']],
            'Friday at local midnight' => ['2026-12-03 22:00:00', 'Europe/Chisinau', ['2026-11-30 16:00:00', '2026-12-07 16:00:00']],
            'Saturday recovers missed Friday' => ['2026-12-05 12:00:00', 'Europe/Chisinau', ['2026-11-30 16:00:00', '2026-12-07 16:00:00']],
            'Sunday still publishes next week' => ['2026-12-06 21:59:59', 'Europe/Chisinau', ['2026-11-30 16:00:00', '2026-12-07 16:00:00']],
            'Monday recovers current week without publishing another' => ['2026-12-06 22:00:00', 'Europe/Chisinau', ['2026-12-07 16:00:00']],
            'Negative UTC offset still Thursday' => ['2026-12-04 02:00:00', 'America/New_York', ['2026-11-30 23:00:00']],
            'Positive UTC offset already Friday' => ['2026-12-03 15:00:00', 'Asia/Tokyo', ['2026-11-30 09:00:00', '2026-12-07 09:00:00']],
        ];
    }

    /**
     * @param  list<string>  $expectedStarts
     */
    #[DataProvider('dueWeeks')]
    public function test_generates_due_weeks_using_each_gyms_local_friday(string $now, string $timezone, array $expectedStarts): void
    {
        $this->travelTo(CarbonImmutable::parse($now, 'UTC'));
        $gym = Gym::factory()->create(['timezone' => $timezone]);
        TrainingSchedule::factory()->for($gym)->create();

        $this->artisan('training-sessions:generate')->assertSuccessful();

        $this->assertSame($expectedStarts, TrainingSession::query()->orderBy('starts_at')->pluck('starts_at')->map(
            fn (CarbonImmutable $startsAt): string => $startsAt->format('Y-m-d H:i:s'),
        )->all());
    }

    public function test_rerunning_after_week_rollover_preserves_history_without_duplicates(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-04 12:00:00', 'UTC'));
        TrainingSchedule::factory()->create();
        $this->artisan('training-sessions:generate')->assertSuccessful();
        $originalIds = TrainingSession::query()->orderBy('id')->pluck('id')->all();
        $this->travelTo(CarbonImmutable::parse('2026-12-07 12:00:00', 'UTC'));

        $this->artisan('training-sessions:generate')
            ->expectsOutputToContain('Ședințe noi create: 0.')
            ->assertSuccessful();

        $this->assertSame($originalIds, TrainingSession::query()->orderBy('id')->pluck('id')->all());
        $this->assertDatabaseCount('training_sessions', 2);
    }

    public function test_inactive_gyms_and_inactive_rules_are_ignored(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-04 12:00:00', 'UTC'));
        TrainingSchedule::factory()->for(Gym::factory()->state(['is_active' => false]))->create();
        TrainingSchedule::factory()->create(['is_active' => false]);
        Gym::factory()->create();

        $this->artisan('training-sessions:generate')->assertSuccessful();

        $this->assertDatabaseEmpty('training_sessions');
    }

    public function test_invalid_rule_reports_failure_and_does_not_block_other_gyms(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-07 12:00:00', 'UTC'));
        $invalidSchedule = TrainingSchedule::factory()->create(['duration_minutes' => 0]);
        $validSchedule = TrainingSchedule::factory()->create();
        Exceptions::fake([RuntimeException::class]);

        $this->artisan('training-sessions:generate')
            ->expectsOutputToContain("Generarea a eșuat pentru sala {$invalidSchedule->gym_id}.")
            ->expectsOutputToContain('Ședințe noi create: 1. Săli cu erori: 1.')
            ->assertFailed();

        $this->assertDatabaseCount('training_sessions', 1);
        $this->assertDatabaseHas('training_sessions', ['training_schedule_id' => $validSchedule->id]);
        Exceptions::assertReported(fn (RuntimeException $exception): bool => $exception->getPrevious() instanceof ValidationException);
    }

    public function test_empty_installation_finishes_successfully_without_creating_sessions(): void
    {
        $this->artisan('training-sessions:generate')
            ->expectsOutputToContain('Ședințe noi create: 0. Săli cu erori: 0.')
            ->assertSuccessful();

        $this->assertDatabaseEmpty('training_sessions');
    }

    public function test_scheduler_checks_due_weeks_every_minute_without_overlapping(): void
    {
        $events = collect(app(Schedule::class)->events())->filter(
            fn (Event $event): bool => str_contains($event->command ?? '', 'training-sessions:generate'),
        );

        $this->assertCount(1, $events);
        $this->assertSame('* * * * *', $events->first()->expression);
        $this->assertTrue($events->first()->withoutOverlapping);
    }
}
