<?php

namespace Database\Factories;

use App\Models\Gym;
use App\Models\GymVisit;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<GymVisit>
 */
class GymVisitFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $now = CarbonImmutable::now('UTC');

        return [
            'gym_id' => Gym::factory(),
            'user_id' => User::factory(),
            'checked_in_at' => $now->subMinutes(15),
            'expires_at' => $now->addHour(),
            'checked_out_at' => null,
        ];
    }
}
