<?php

namespace Database\Seeders;

use App\Models\Gym;
use App\Models\Membership;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class WeeklyDemoScheduleSeeder extends Seeder
{
    public function run(): void
    {
        abort_unless(app()->environment(['local', 'testing']), 403);

        DB::transaction(function (): void {
            $this->call(FitlineDemoSeeder::class);
            $owner = User::query()->where('name', 'Proprietar Fitline Demo')->firstOrFail();
            $locations = [
                ['Fitline Botanica', 'Chișinău', 'bd. Dacia 24', 'Elena Moraru', 'Pilates Reformer'],
                ['Fitline Centru', 'Chișinău', 'str. București 62', 'Andrei Rusu', 'Functional Strength'],
                ['Fitline Râșcani', 'Chișinău', 'bd. Moscova 12', 'Ana Popa', 'Yoga & Mobility'],
                ['Fitline Bălți', 'Bălți', 'str. Independenței 18', 'Mihai Ciobanu', 'HIIT & Conditioning'],
            ];

            foreach ($locations as [$name, $city, $address, $trainer, $specialty]) {
                $gym = Gym::query()->firstOrCreate(['owner_id' => $owner->id, 'name' => $name], [
                    'description' => "Locație demonstrativă Fitline. Forță, cardio și clase de grup. Antrenor: {$trainer}, specializare: {$specialty}.",
                    'city' => $city,
                    'address' => $address,
                    'timezone' => 'Europe/Chisinau',
                    'contact_email' => 'demo@fitline.example',
                    'phone' => '+37322000000',
                    'is_active' => true,
                ]);
                foreach (['reception', 'fitness', 'exterior'] as $order => $photo) {
                    $gym->photos()->firstOrCreate(['path' => "gyms/demo/{$photo}.jpg"], ['sort_order' => $order]);
                }
            }

            $this->call([GymOpeningHourSeeder::class, MembershipPlanSeeder::class]);
            $gyms = Gym::active()->whereHas('owner', fn (Builder $query): Builder => $query->whereKey($owner->id))->orderBy('id')->get();
            $trainers = ['Elena Moraru', 'Andrei Rusu', 'Ana Popa', 'Mihai Ciobanu', 'Irina Lungu', 'Radu Stoica'];
            $classes = ['Pilates Reformer', 'Yoga & Mobility', 'Functional Strength', 'Spinning', 'HIIT & Conditioning', 'Posture & Core', 'Stretching'];
            $member = User::query()->where('email', 'member@fitline.example')->firstOrFail();

            foreach ($gyms as $gymIndex => $gym) {
                $classTrainers = $gym->trainingSchedules()->whereNotNull('trainer_id')->pluck('trainer_id', 'name');
                $registeredTrainers = $gym->trainers()->get()->keyBy('id');
                $monday = CarbonImmutable::now($gym->timezone)->startOfWeek();
                foreach (range(0, 55) as $offset) {
                    $day = $monday->addDays($offset);
                    $hours = $day->isWeekday() ? [7, 12, 18] : [10, 12, 16];
                    foreach ($hours as $slot => $hour) {
                        $name = $classes[($day->dayOfWeekIso + $slot + $gymIndex) % count($classes)];
                        $trainer = $trainers[($gymIndex + $slot) % count($trainers)];
                        $registeredTrainer = $registeredTrainers->get($classTrainers->get($name));
                        $trainer = $registeredTrainer?->name ?? $trainer;
                        $startsAt = $day->setTime($hour, $slot === 0 ? 30 : 0)->utc();
                        $gym->trainingSessions()->firstOrCreate(['name' => $name, 'starts_at' => $startsAt], [
                            'description' => "Clasă demonstrativă de {$name}, cu durată de 50 minute. Antrenor: {$trainer}. Studio ".($slot + 1).'. Programul se repetă săptămânal.',
                            'ends_at' => $startsAt->addMinutes(50),
                            'capacity' => [12, 20, 16][$slot],
                            'trainer_id' => $registeredTrainer?->id,
                        ]);
                    }
                }

                $plan = $gym->membershipPlans()->where('name', 'Full Time — 1 lună')->firstOrFail();
                if (! $member->memberships()->where('membership_plan_id', $plan->id)->where('is_demo', true)->exists()) {
                    Membership::factory()->for($member)->forPlan($plan, CarbonImmutable::now('UTC'))->create();
                }
            }
        });
    }
}
