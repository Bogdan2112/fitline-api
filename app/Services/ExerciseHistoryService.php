<?php

namespace App\Services;

use App\Models\Exercise;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ExerciseHistoryService
{
    public function previousFor(Exercise $exercise, User $user): ?Exercise
    {
        $workout = $exercise->workout;

        return Exercise::query()
            ->select(['exercises.*', 'workouts.created_at as performed_at'])
            ->join('workouts', 'workouts.id', '=', 'exercises.workout_id')
            ->where('exercises.name', $exercise->name)
            ->where('exercises.kind', $exercise->kind)
            ->whereHas('workout.week', fn (Builder $query): Builder => $query->where('user_id', $user->id))
            ->whereHas('sets')
            ->where(fn (Builder $query): Builder => $query->where('workouts.created_at', '<', $workout->created_at)
                ->orWhere(fn (Builder $tie): Builder => $tie->where('workouts.created_at', $workout->created_at)->where('workouts.id', '<', $workout->id)))
            ->with(['sets' => fn (HasMany $query): HasMany => $query->orderBy('id')])
            ->orderByDesc('workouts.created_at')->orderByDesc('workouts.id')->orderByDesc('exercises.id')
            ->first();
    }
}
