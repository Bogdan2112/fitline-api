<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TrainingScheduleResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'trainer_id' => $this->trainer_id,
            'trainer' => new TrainerResource($this->whenLoaded('trainer')),
            'name' => $this->name,
            'description' => $this->description,
            'day_of_week' => $this->day_of_week,
            'starts_at' => substr($this->starts_at, 0, 5),
            'duration_minutes' => $this->duration_minutes,
        ];
    }
}
