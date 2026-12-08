<?php

namespace App\Services;

use App\Models\Gym;
use App\Models\Trainer;
use App\Models\TrainingSession;
use Carbon\CarbonImmutable;
use Illuminate\Pagination\LengthAwarePaginator;

class TrainingSessionService
{
    /** @return LengthAwarePaginator<int, TrainingSession> */
    public function listForDate(Gym $gym, ?string $date = null, int $perPage = 15, int $page = 1, ?string $week = null, ?Trainer $trainer = null): LengthAwarePaginator
    {
        abort_unless($gym->is_active, 404);

        $day = $date === null
            ? CarbonImmutable::now($gym->timezone)->startOfDay()
            : CarbonImmutable::createFromFormat('!Y-m-d', $date, $gym->timezone);

        if ($week !== null) {
            $day = CarbonImmutable::createFromFormat('!Y-m-d', $week, $gym->timezone)->startOfWeek();
        }

        $end = $week !== null ? $day->addWeek() : $day->addDay();

        $sessions = $gym->trainingSessions()->with('trainer');

        if ($trainer !== null) {
            abort_unless($trainer->gym_id === $gym->id && $trainer->is_active, 404);
            $sessions->where('trainer_id', $trainer->id)->whereNull('cancelled_at')->where('starts_at', '>', CarbonImmutable::now('UTC'));
        }

        return $sessions
            ->withCount('bookings')
            ->where('starts_at', '>=', $day->utc())
            ->where('starts_at', '<', $end->utc())
            ->orderBy('starts_at')->orderBy('id')
            ->paginate($perPage, ['*'], 'page', $page)
            ->appends([$week !== null ? 'week' : 'date' => $day->toDateString(), 'per_page' => $perPage]);
    }

    public function findForGym(Gym $gym, int $sessionId): TrainingSession
    {
        abort_unless($gym->is_active, 404);

        return $gym->trainingSessions()
            ->with('trainer')
            ->withCount('bookings')
            ->findOrFail($sessionId);
    }
}
