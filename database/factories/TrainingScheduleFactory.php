<?php

namespace Database\Factories;

use App\Models\Gym;
use App\Models\TrainingSchedule;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TrainingSchedule>
 */
class TrainingScheduleFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'gym_id' => Gym::factory(),
            'name' => 'Spinning',
            'description' => 'Ședință săptămânală de Spinning, cu durata de 50 de minute.',
            'day_of_week' => 1,
            'starts_at' => '18:00:00',
            'duration_minutes' => 50,
            'capacity' => 16,
            'is_active' => true,
        ];
    }
}
