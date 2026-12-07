<?php

namespace App\Http\Resources;

use App\Models\Exercise;
use App\Models\Set;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProgressWorkoutResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'created_at' => $this->created_at,
            'duration_seconds' => $this->duration_seconds,
            'volume' => $this->volume,
            'week' => ['id' => $this->week->id, 'name' => $this->week->name],
            'exercises' => $this->exercises->map(fn (Exercise $exercise): array => [
                'id' => $exercise->id,
                'name' => $exercise->name,
                'kind' => $exercise->kind,
                'duration_seconds' => $exercise->duration_seconds,
                'target_muscle' => $exercise->target_muscle,
                'mechanic' => $exercise->mechanic,
                'sets' => $exercise->sets->map(fn (Set $set): array => [
                    'id' => $set->id,
                    'kg' => (float) $set->kg,
                    'reps' => (int) $set->reps,
                ]),
            ]),
        ];
    }
}
