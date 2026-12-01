<?php

namespace Database\Seeders;

use App\Models\Gym;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Seeder;

class TrainingScheduleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        abort_unless(app()->environment(['local', 'testing']), 403);

        $gyms = Gym::active()->whereHas(
            'owner',
            fn (Builder $query): Builder => $query->where('name', 'Proprietar Fitline Demo'),
        )->get();

        foreach ($gyms as $gym) {
            $gym->trainingSchedules()->firstOrCreate(
                ['name' => 'Spinning', 'day_of_week' => 1, 'starts_at' => '18:00:00'],
                [
                    'description' => 'Ședință săptămânală demonstrativă de Spinning, cu durata de 50 de minute.',
                    'duration_minutes' => 50,
                    'capacity' => 16,
                    'is_active' => true,
                ],
            );
        }
    }
}
