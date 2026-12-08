<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TrainingSessionResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'gym' => new GymResource(
                $this->whenLoaded('gym')
            ),
            'gym_id' => $this->gym_id,
            'trainer_id' => $this->trainer_id,
            'trainer' => new TrainerResource($this->whenLoaded('trainer')),
            'name' => $this->name,
            'description' => $this->description,
            'starts_at' => $this->starts_at->toISOString(),
            'ends_at' => $this->ends_at->toISOString(),
            'capacity' => $this->capacity,
            'bookings_count' => $this->whenCounted('bookings'),
            'available_places' => $this->whenCounted(
                'bookings',
                fn (): ?int => $this->capacity === null
                    ? null
                    : max(0, $this->capacity - $this->bookings_count),
            ),
            'cancelled_at' => $this->cancelled_at?->toISOString(),
        ];
    }
}
