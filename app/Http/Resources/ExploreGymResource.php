<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class ExploreGymResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $photo = $this->photos->first();

        return [
            'id' => $this->id, 'name' => $this->name, 'city' => $this->city, 'area' => $this->area,
            'address' => $this->address, 'description' => $this->description, 'timezone' => $this->timezone,
            'facilities' => $this->facilities ?? [],
            'photo_url' => $photo ? Storage::disk('public')->url($photo->path) : null,
            'opening_hours' => GymOpeningHourResource::collection($this->openingHours),
            'plans_count' => $this->active_plans_count ?? $this->whenLoaded('membershipPlans', fn (): int => $this->membershipPlans->count()),
            'min_price_per_30_days' => $this->lowest_price === null ? null : round((float) $this->lowest_price / 100, 2),
            'currency' => $request->query('currency', 'MDL'),
        ];
    }
}
