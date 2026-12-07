<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class ExplorePlanResource extends MembershipPlanResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            ...parent::toArray($request),
            'category' => $this->category,
            'price_per_30_days' => round($this->price_amount * 30 / $this->duration_days / 100, 2),
            'gym' => new ExploreGymResource($this->gym),
        ];
    }
}
