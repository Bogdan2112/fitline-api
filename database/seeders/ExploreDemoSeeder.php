<?php

namespace Database\Seeders;

use App\Models\Gym;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Seeder;

class ExploreDemoSeeder extends Seeder
{
    public function run(): void
    {
        abort_unless(app()->environment(['local', 'testing']), 403);
        $owner = User::query()->firstOrCreate(
            ['email' => 'map-owner@fitline.example'],
            ['name' => 'Fitline Hartă Demo', 'password' => str()->random(40)],
        );
        $locations = [
            ['Centru', 47.0245, 28.8323],
            ['Botanica', 46.9888, 28.8668],
            ['Râșcani', 47.0506, 28.8564],
            ['Buiucani', 47.0374, 28.7909],
            ['Ciocana', 47.0538, 28.8921],
        ];
        foreach ($locations as [$area, $latitude, $longitude]) {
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
        }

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
}
