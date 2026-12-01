<?php

namespace Tests\Feature;

use App\Models\Gym;
use App\Models\TrainingSession;
use Database\Seeders\WeeklyDemoScheduleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WeeklyDemoScheduleTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_has_repeatable_weekly_classes_and_memberships_without_duplicates(): void
    {
        $this->travelTo(now()->setDate(2026, 11, 27)->setTime(12, 0));
        $unrelatedGym = Gym::factory()->create();

        $this->seed(WeeklyDemoScheduleSeeder::class);
        $this->seed(WeeklyDemoScheduleSeeder::class);

        $this->assertDatabaseCount('gyms', 7);
        $this->assertDatabaseCount('membership_plans', 72);
        $this->assertDatabaseCount('memberships', 6);
        $this->assertDatabaseCount('training_sessions', 1008);
        $this->assertSame(0, $unrelatedGym->trainingSessions()->count());
        $gym = Gym::query()->where('name', 'Fitline Botanica')->firstOrFail();
        $sessions = $gym->trainingSessions()->orderBy('starts_at')->get();
        $first = $sessions->first();
        $nextWeek = $sessions->get(21);
        $this->assertSame($first->name, $nextWeek->name);
        $this->assertSame('2026-11-23 07:30', $first->starts_at->setTimezone($gym->timezone)->format('Y-m-d H:i'));
        $this->assertSame('2026-11-30 07:30', $nextWeek->starts_at->setTimezone($gym->timezone)->format('Y-m-d H:i'));
        $this->assertSame(50.0, $first->starts_at->diffInMinutes($first->ends_at));
        $this->assertStringContainsString('Antrenor:', $first->description);
        $this->assertSame(3, TrainingSession::query()->where('gym_id', $gym->id)
            ->whereBetween('starts_at', ['2026-11-27 00:00:00', '2026-11-27 23:59:59'])->count());
    }
}
