<?php

namespace Database\Seeders;

use App\Models\Gym;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Seeder;

class GymPresentationDemoSeeder extends Seeder
{
    public function run(): void
    {
        abort_unless(app()->environment(['local', 'testing']), 403);

        $gyms = Gym::active()->whereHas('owner', fn (Builder $query): Builder => $query->where('name', 'Proprietar Fitline Demo'))->get();

        foreach ($gyms as $gym) {
            $sessions = $gym->trainingSessions()->whereNull('training_schedule_id')->whereNull('cancelled_at')->orderBy('starts_at')->get();
            foreach ($sessions as $session) {
                $localStart = CarbonImmutable::instance($session->starts_at)->setTimezone($gym->timezone);
                $schedule = $gym->trainingSchedules()->firstOrCreate([
                    'name' => $session->name,
                    'day_of_week' => $localStart->dayOfWeekIso,
                    'starts_at' => $localStart->format('H:i:s'),
                ], [
                    'description' => $session->description,
                    'duration_minutes' => (int) $session->starts_at->diffInMinutes($session->ends_at),
                    'capacity' => $session->capacity,
                    'is_active' => true,
                ]);

                if (! $schedule->trainingSessions()->where('starts_at', $session->starts_at)->exists()) {
                    $session->update(['training_schedule_id' => $schedule->id]);
                }
            }
        }
    }
}
