<?php

namespace App\Services;

use App\Models\User;
use App\Models\Workout;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class ProgressService
{
    /**
     * @return Collection<int, Workout>
     */
    public function historyForUser(User $user): Collection
    {
        return Workout::query()
            ->whereHas('week', fn (Builder $query): Builder => $query->where('user_id', $user->id))
            ->whereBetween('created_at', [now()->subDays(365)->startOfDay(), now()])
            ->with(['week:id,name', 'exercises.sets'])
            ->orderBy('created_at')
            ->orderBy('id')
            ->get();
    }
}
