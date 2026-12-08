<?php

namespace Database\Seeders;

use App\Models\Gym;
use App\Services\TrainingScheduleService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class TrainerSeeder extends Seeder
{
    public function run(TrainingScheduleService $service): void
    {
        abort_unless(app()->environment(['local', 'testing']), 403);

        $profiles = [
            'Elena Moraru' => ['Instructor Yoga & Mobility', 'Mișcare conștientă și respirație. Elena îmbină yoga cu exerciții de mobilitate și relaxare, adaptate fiecărui nivel.', ['Yoga', 'Mobilitate', 'Stretching'], 8, '61a8cd66-2e42-4b59-ba36-5cbcb1671b2e.jpg', ['Yoga & Mobility', 'Stretching']],
            'Ana Popa' => ['Instructor Pilates Reformer', 'Ana pune accent pe control, aliniament și stabilitate. Clasele sale de Pilates urmăresc mișcări precise și progres gradual.', ['Pilates', 'Reformer', 'Postură'], 6, '90f8bda4-fc52-417c-b1b5-1c8c9cb43388.jpg', ['Pilates Reformer']],
            'Andrei Rusu' => ['Antrenor Functional Strength', 'Andrei construiește antrenamente funcționale în jurul tehnicii și forței. Exercițiile pot fi adaptate experienței participanților.', ['Forță', 'Funcțional', 'Tehnică'], 10, '06695a2b-2013-44f4-80b5-7b54dfe97772.jpg', ['Functional Strength']],
            'Mihai Ciobanu' => ['Instructor Posture & Core', 'Mihai lucrează cu exerciții pentru stabilitate și controlul trunchiului, cu atenție la execuție și postură.', ['Core', 'Postură', 'Stabilitate'], 7, null, ['Posture & Core']],
            'Irina Lungu' => ['Instructor Spinning', 'Clase energice de ciclism indoor, cu intervale de efort și ritmuri variate. Irina te ghidează să alegi intensitatea potrivită.', ['Spinning', 'Cardio', 'Anduranță'], 5, 'bb5f1353-000d-4824-8115-20ac9d5c3820.jpg', ['Spinning']],
            'Radu Stoica' => ['Antrenor HIIT & Conditioning', 'Radu combină intervale scurte de efort cu pauze active. Clasele includ variante pentru niveluri diferite de pregătire.', ['HIIT', 'Condiționare', 'Rezistență'], 9, null, ['HIIT & Conditioning']],
        ];

        foreach ($profiles as $profile) {
            if ($profile[4] !== null) {
                Storage::disk('public')->put('trainers/demo/'.$profile[4], file_get_contents(base_path('mobile/assets/figma/'.$profile[4])));
            }
        }

        $gyms = Gym::query()->whereHas('owner', fn (Builder $query): Builder => $query->where('name', 'Proprietar Fitline Demo'))->get();
        foreach ($gyms as $gym) {
            DB::transaction(function () use ($gym, $profiles, $service): void {
                $trainers = [];
                $classTrainers = [];
                foreach ($profiles as $name => [$headline, $bio, $specialties, $experience, $photo, $classes]) {
                    $trainer = $gym->trainers()->updateOrCreate(['name' => $name], [
                        'headline' => $headline, 'bio' => $bio, 'specialties' => $specialties,
                        'experience_years' => $experience, 'photo_path' => $photo ? 'trainers/demo/'.$photo : null, 'is_active' => true,
                    ]);
                    $trainers[$name] = $trainer;
                    foreach ($classes as $class) {
                        $classTrainers[$class] = $trainer;
                    }
                }

                $sessions = $gym->trainingSessions()->withCount('bookings')->where('description', 'like', 'Clasă demonstrativă%')->get();
                foreach ($sessions as $session) {
                    preg_match('/Antrenor:\s*([^\.]+)\./u', $session->description, $matches);
                    $trainer = $session->starts_at->isFuture() && $session->bookings_count === 0
                        ? ($classTrainers[$session->name] ?? null)
                        : ($trainers[trim($matches[1] ?? '')] ?? null);
                    if ($trainer !== null) {
                        $session->update([
                            'trainer_id' => $trainer->id,
                            'description' => preg_replace('/Antrenor:\s*[^\.]+\./u', 'Antrenor: '.$trainer->name.'.', $session->description),
                        ]);
                    }
                }

                foreach ($gym->trainingSchedules()->get() as $schedule) {
                    if (isset($classTrainers[$schedule->name])) {
                        $schedule->update(['trainer_id' => $classTrainers[$schedule->name]->id]);
                        $schedule->trainingSessions()->whereNull('trainer_id')->update(['trainer_id' => $schedule->trainer_id]);
                    }
                }

                foreach (array_values($classTrainers) as $index => $trainer) {
                    $class = array_keys($classTrainers)[$index];
                    $gym->trainingSchedules()->firstOrCreate([
                        'name' => $class, 'day_of_week' => $index % 5 + 1, 'starts_at' => sprintf('%02d:15:00', [9, 10, 14, 15, 16, 19, 20][$index]),
                    ], [
                        'trainer_id' => $trainer->id, 'description' => 'Clasă demonstrativă de '.$class.'. Antrenor: '.$trainer->name.'. Studio '.($index % 3 + 1).'.',
                        'duration_minutes' => [45, 50, 55][$index % 3], 'capacity' => [12, 16, 20][$index % 3], 'is_active' => true,
                    ]);
                }

                $week = CarbonImmutable::now($gym->timezone)->startOfWeek();
                $service->generateForWeek($gym, $week);
                $service->generateForWeek($gym, $week->addWeek());
            });
        }
    }
}
