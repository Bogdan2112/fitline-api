<?php

namespace App\Services;

use App\Models\Gym;
use App\Models\TrainingSession;
use Carbon\CarbonImmutable;
use Illuminate\Pagination\LengthAwarePaginator;

class TrainingSessionService
{
    /** @return LengthAwarePaginator<int, TrainingSession> */
    public function listForDate(Gym $gym, ?string $date = null, int $perPage = 15, int $page = 1, ?string $week = null): LengthAwarePaginator
    {
        abort_unless($gym->is_active, 404);

        $day = $date === null
            ? CarbonImmutable::now($gym->timezone)->startOfDay()
            : CarbonImmutable::createFromFormat('!Y-m-d', $date, $gym->timezone);

        if ($week !== null) {
            $day = CarbonImmutable::createFromFormat('!Y-m-d', $week, $gym->timezone)->startOfWeek();
        }

        $end = $week !== null ? $day->addWeek() : $day->addDay();

        return $gym->trainingSessions()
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
            ->withCount('bookings')
            ->findOrFail($sessionId);
    }
}
