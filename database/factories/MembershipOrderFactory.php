<?php

namespace Database\Factories;

use App\Models\MembershipOrder;
use App\Models\MembershipPlan;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MembershipOrder>
 */
class MembershipOrderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(), 'membership_plan_id' => MembershipPlan::factory(),
            'plan_name' => 'Abonament de test', 'price_amount' => 60000, 'currency' => 'MDL',
            'duration_days' => 30, 'allowed_days' => [1, 2, 3, 4, 5, 6, 7],
            'access_ends_at' => null, 'status' => 'pending', 'is_test' => true,
        ];
    }
}
