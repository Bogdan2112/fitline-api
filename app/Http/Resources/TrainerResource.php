<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class TrainerResource extends JsonResource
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
            'gym_id' => $this->gym_id,
            'name' => $this->name,
            'headline' => $this->headline,
            'bio' => $this->bio,
            'specialties' => $this->specialties ?? [],
            'experience_years' => $this->experience_years,
            'photo_url' => $this->photo_path ? Storage::disk('public')->url($this->photo_path) : null,
        ];
    }
}
