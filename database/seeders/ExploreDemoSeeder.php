<?php

namespace Database\Seeders;

use App\Models\Gym;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Seeder;
use Illuminate\Http\File;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class ExploreDemoSeeder extends Seeder
{
    public function run(): void
    {
        abort_unless(app()->environment(['local', 'testing']), 403);
        $photos = $this->preparePhotos();

        $owner = User::query()->firstOrCreate(
            ['email' => 'map-owner@fitline.example'],
            ['name' => 'Fitline Hartă Demo', 'password' => str()->random(40)],
        );
        $locations = [
            ['Centru', 47.0245, 28.8323, '09:00:00', '15:00:00'],
            ['Botanica', 46.9888, 28.8668, '09:10:00', '15:30:00'],
            ['Râșcani', 47.0506, 28.8564, '09:20:00', '16:00:00'],
            ['Buiucani', 47.0374, 28.7909, '09:30:00', '16:30:00'],
            ['Ciocana', 47.0538, 28.8921, '09:40:00', '17:00:00'],
        ];
        $classes = [
            1 => ['Spinning', '18:00:00'],
            2 => ['Pilates', '12:00:00'],
            3 => ['Functional Strength', '18:00:00'],
            4 => ['Yoga & Mobility', '12:00:00'],
            5 => ['HIIT & Conditioning', '18:00:00'],
            6 => ['Posture & Core', '10:30:00'],
            7 => ['Stretching', '12:00:00'],
        ];
        foreach ($locations as $locationIndex => [$area, $latitude, $longitude, $morningStart, $afternoonStart]) {
            $gym = Gym::query()->firstOrCreate(
                ['owner_id' => $owner->id, 'name' => 'Fitline Demo '.$area],
                [
                    'city' => 'Chișinău',
                    'area' => $area,
                    'address' => 'Sectorul '.$area.', Chișinău',
                    'latitude' => $latitude,
                    'longitude' => $longitude,
                    'description' => 'Locație demonstrativă pe harta Fitline.',
                    'timezone' => 'Europe/Chisinau',
                    'is_active' => true,
                    'facilities' => ['Zonă forță'],
                ],
            );
            if (! $gym->photos()->exists()) {
                $gym->photos()->createMany($photos);
            }

            $gym->membershipPlans()->firstOrCreate(
                ['name' => 'Full Access — 1 lună'],
                [
                    'category' => 'full_access',
                    'description' => 'Abonament demonstrativ pentru 30 de zile.',
                    'price_amount' => 45000,
                    'currency' => 'MDL',
                    'duration_days' => 30,
                    'allowed_days' => [1, 2, 3, 4, 5, 6, 7],
                    'is_active' => true,
                ],
            );

            foreach ($classes as $day => [$name, $startsAt]) {
                $morningClass = $classes[1 + ($day + $locationIndex) % count($classes)][0];
                $afternoonClass = $classes[1 + ($day + $locationIndex + 1) % count($classes)][0];

                foreach ([$startsAt => $name, $morningStart => $morningClass, $afternoonStart => $afternoonClass] as $start => $className) {
                    $gym->trainingSchedules()->firstOrCreate(
                        ['name' => $className, 'day_of_week' => $day, 'starts_at' => $start],
                        ['description' => "Clasă demonstrativă de {$className}.", 'duration_minutes' => 50, 'capacity' => 16, 'is_active' => true],
                    );
                }
            }
        }

        $this->callWith(GymOpeningHourSeeder::class, ['ownerId' => $owner->id]);
        $this->callWith(MembershipPlanSeeder::class, ['ownerId' => $owner->id]);

        $gyms = Gym::query()->whereHas('owner', fn (Builder $query): Builder => $query->where('name', 'Proprietar Fitline Demo'))->get();
        foreach ($gyms as $gym) {
            if ($gym->area === null) {
                $gym->area = str_contains(mb_strtolower($gym->city), 'chișinău') ? 'Botanica' : 'Centru';
            }
            if ($gym->facilities === null) {
                $gym->facilities = ['Saună', 'Clase de grup', 'Parcare', 'Zonă forță'];
            }
            $gym->save();
            foreach ($gym->membershipPlans()->whereNull('category')->get() as $plan) {
                $plan->update(['category' => str_starts_with($plan->name, 'Part Time') ? 'part_time' : (str_starts_with($plan->name, 'Weekend') ? 'weekend' : 'full_access')]);
            }
        }
    }

    /** @return list<array{path: string, sort_order: int}> */
    private function preparePhotos(): array
    {
        $assets = [
            'reception.jpg' => '11d42e99-a8b9-4e42-b172-821b5ca1f3ac.jpg',
            'fitness.jpg' => 'c99ca51c-298a-40a2-80ae-18dc79b5513b.jpg',
            'exterior.jpg' => 'd7159b4d-b51a-4923-b951-d36382941c42.jpg',
        ];
        $storage = Storage::disk('public');
        $photos = [];

        foreach ($assets as $filename => $asset) {
            $path = 'gyms/demo/'.$filename;
            if ($storage->missing($path)
                && $storage->putFileAs('gyms/demo', new File(base_path('mobile/assets/figma/'.$asset)), $filename) === false) {
                throw new RuntimeException("Could not prepare demo photo {$path}.");
            }

            $photos[] = ['path' => $path, 'sort_order' => count($photos)];
        }

        return $photos;
    }
}
