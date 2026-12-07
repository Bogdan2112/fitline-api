<?php

namespace Database\Seeders;

use App\Models\User;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class WorkoutHistoryDemoSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        abort_unless(app()->environment(['local', 'testing']), 403);
        $user = User::query()->where('email', 'member@fitline.example')->firstOrFail();
        $monday = CarbonImmutable::now('Europe/Chisinau')->startOfWeek(CarbonInterface::MONDAY);

        DB::transaction(function () use ($user, $monday): void {
            for ($weeksAgo = 11; $weeksAgo >= 0; $weeksAgo--) {
                $start = $monday->subWeeks($weeksAgo);
                $week = $user->weeks()->firstOrCreate(
                    ['name' => 'Demo · '.$start->format('d.m.Y')],
                    ['created_at' => $start->utc(), 'updated_at' => $start->utc()],
                );

                foreach ([0 => 'Upper body A', 2 => 'Lower body & Core', 4 => 'Full body'] as $offset => $name) {
                    $performedAt = $start->addDays($offset)->setTime(9, 0);
                    if ($performedAt->isFuture()) {
                        continue;
                    }

                    $workout = $week->workouts()->firstOrNew(['name' => $name.' · Demo']);
                    if ($workout->exists) {
                        continue;
                    }

                    $workout->forceFill([
                        'duration_seconds' => (42 + (11 - $weeksAgo) * 2 + $offset) * 60,
                        'created_at' => $performedAt->utc(),
                        'updated_at' => $performedAt->utc(),
                    ])->save();

                    foreach ([['Împins la bancă', 'Piept', 'Bară olimpică', 40], ['Ramat la cablu', 'Spate', 'Aparat cabluri', 50], ['Genuflexiuni', 'Picioare', 'Bară olimpică', 65]] as [$exerciseName, $muscle, $equipment, $baseWeight]) {
                        $exercise = $workout->exercises()->create([
                            'name' => $exerciseName, 'target_muscle' => $muscle, 'mechanic' => $equipment,
                            'created_at' => $performedAt->utc(), 'updated_at' => $performedAt->utc(),
                        ]);

                        for ($setIndex = 0; $setIndex < 3; $setIndex++) {
                            $exercise->sets()->create([
                                'kg' => $baseWeight + (11 - $weeksAgo) * 2.5 - $setIndex * 2.5,
                                'reps' => 8 + $setIndex,
                                'created_at' => $performedAt->utc(), 'updated_at' => $performedAt->utc(),
                            ]);
                        }
                    }
                }
            }
        });
    }
}
