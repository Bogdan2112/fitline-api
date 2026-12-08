<?php

namespace App\Services;

use App\Models\Gym;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class TrainingScheduleService
{
    public function generateForWeek(Gym $gym, CarbonImmutable $weekStart): int
    {
        return DB::transaction(function () use ($gym, $weekStart): int {
            $gym = Gym::query()->lockForUpdate()->findOrFail($gym->id);

            if (! $gym->is_active) {
                return 0;
            }

            $weekStart = $weekStart
                ->setTimezone($gym->timezone)
                ->startOfWeek(CarbonInterface::MONDAY);
            $weekEnd = $weekStart->addWeek();
            $createdCount = 0;

            $schedules = $gym->trainingSchedules()
                ->where('is_active', true)
                ->orderBy('day_of_week')
                ->orderBy('starts_at')
                ->orderBy('id')
                ->lockForUpdate()
                ->get();

            foreach ($schedules as $schedule) {
                $session = $schedule->trainingSessions()
                    ->where('starts_at', '>=', $weekStart->utc())
                    ->where('starts_at', '<', $weekEnd->utc())
                    ->firstOrNew();

                if ($session->exists) {
                    continue;
                }

                Validator::make($schedule->only([
                    'day_of_week', 'starts_at', 'duration_minutes', 'capacity', 'trainer_id',
                ]), [
                    'day_of_week' => ['required', 'integer', 'between:1,7'],
                    'starts_at' => ['required', 'date_format:H:i,H:i:s'],
                    'duration_minutes' => ['required', 'integer', 'between:1,65535'],
                    'capacity' => ['nullable', 'integer', 'between:1,65535'],
                    'trainer_id' => ['nullable', Rule::exists('trainers', 'id')->where('gym_id', $gym->id)->where('is_active', true)],
                ])->validate();

                $day = $weekStart->addDays($schedule->day_of_week - 1);
                $startsAt = $day->setTimeFromTimeString($schedule->starts_at);

                if ($startsAt->format('Y-m-d H:i') !== $day->toDateString().' '.substr($schedule->starts_at, 0, 5)) {
                    throw ValidationException::withMessages([
                        'starts_at' => 'Ora regulii nu există în fusul sălii pentru data aleasă.',
                    ]);
                }

                $startsAt = $startsAt->utc();
                $endsAt = $startsAt->addMinutes($schedule->duration_minutes);

                $session->fill([
                    'name' => $schedule->name,
                    'description' => $schedule->description,
                    'starts_at' => $startsAt,
                    'ends_at' => $endsAt,
                    'capacity' => $schedule->capacity,
                    'trainer_id' => $schedule->trainer_id,
                ]);
                $session->gym()->associate($gym);
                $session->save();
                $createdCount++;
            }

            return $createdCount;
        }, 3);
    }
}
