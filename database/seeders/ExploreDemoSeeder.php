<?php

namespace Database\Seeders;

use App\Models\Gym;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Seeder;

class ExploreDemoSeeder extends Seeder
{
    public function run(): void
    {
        abort_unless(app()->environment(['local', 'testing']), 403);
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
