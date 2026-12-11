<?php

namespace App\Services;

use App\Models\User;
use App\Models\Week;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Pagination\LengthAwarePaginator;

class JournalService
{
    /** @return LengthAwarePaginator<int, Week> */
    public function weeks(User $user, int $year, int $perPage, int $page): LengthAwarePaginator
    {
        $start = CarbonImmutable::create($year, 1, 1, 0, 0, 0, 'Europe/Chisinau')->utc();
        $end = $start->setTimezone('Europe/Chisinau')->addYear()->utc();

        return $this->summaries($user)->where('created_at', '>=', $start)->where('created_at', '<', $end)
            ->orderByDesc('workouts_max_created_at')->orderByDesc('created_at')->orderByDesc('id')
            ->paginate($perPage, ['weeks.*'], 'page', $page)->appends(['year' => $year, 'per_page' => $perPage]);
    }

    public function currentWeek(User $user): ?Week
    {
        $monday = CarbonImmutable::now('Europe/Chisinau')->startOfWeek(CarbonInterface::MONDAY);

        return $this->summaries($user)->where('created_at', '>=', $monday->utc())
            ->where('created_at', '<', $monday->addWeek()->utc())
            ->orderByDesc('created_at')->orderByDesc('id')->first();
    }

    /** @return Builder<Week> */
    private function summaries(User $user): Builder
    {
        $monday = CarbonImmutable::now('Europe/Chisinau')->startOfWeek(CarbonInterface::MONDAY);
        $weeks = Week::query()->where('user_id', $user->id)->withCount('workouts')
            ->withSum('workouts', 'duration_seconds')
            ->withMax('workouts', 'created_at')
            ->with(['workouts' => fn (HasMany $query): HasMany => $query->select(['id', 'week_id', 'name', 'created_at', 'duration_seconds'])->withCount('exercises')->orderByDesc('created_at')->orderByDesc('id')->limit(3)]);

        foreach (range(1, 7) as $day) {
            $from = $monday->addDays($day - 1)->utc();
            $until = $monday->addDays($day)->utc();
            $weeks->withExists(['workouts as day_'.$day => fn (Builder $query): Builder => $query->where('created_at', '>=', $from)->where('created_at', '<', $until)]);
        }

        return $weeks;
    }
}
