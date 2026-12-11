<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MembershipOrderResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id, 'status' => $this->status, 'is_test' => $this->is_test,
            'membership_plan_id' => $this->membership_plan_id, 'membership_id' => $this->membership_id,
            'gym' => ['id' => $this->membershipPlan->gym->id, 'name' => $this->membershipPlan->gym->name],
            'plan_name' => $this->plan_name, 'price_amount' => $this->price_amount,
            'currency' => $this->currency, 'duration_days' => $this->duration_days,
            'allowed_days' => $this->allowed_days,
            'access_ends_at' => $this->access_ends_at === null ? null : substr($this->access_ends_at, 0, 5),
            'created_at' => $this->created_at->toISOString(),
            'completed_at' => $this->completed_at?->toISOString(),
        ];
    }
}
