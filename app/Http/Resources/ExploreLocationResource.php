<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class ExploreLocationResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $photo = $this->photos->first();

        return [
            'id' => $this->id, 'name' => $this->name, 'city' => $this->city,
            'address' => $this->address, 'timezone' => $this->timezone,
            'latitude' => $this->latitude, 'longitude' => $this->longitude,
            'facilities' => $this->facilities ?? [],
            'photo_url' => $photo ? Storage::disk('public')->url($photo->path) : null,
            'opening_hours' => GymOpeningHourResource::collection($this->openingHours),
            'plans_count' => $this->plans_count,
        ];
    }
}
