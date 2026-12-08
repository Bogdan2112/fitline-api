<?php

namespace Database\Factories;

use App\Models\Gym;
use App\Models\Trainer;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Trainer>
 */
class TrainerFactory extends Factory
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
            'name' => fake()->unique()->name(),
            'headline' => 'Instructor Yoga & Pilates',
            'bio' => 'Clase adaptate pentru mobilitate, control și progres.',
            'specialties' => ['Yoga', 'Pilates'],
            'experience_years' => 8,
            'is_active' => true,
        ];
    }
}
