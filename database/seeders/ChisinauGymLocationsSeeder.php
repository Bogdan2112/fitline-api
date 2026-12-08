<?php

namespace Database\Seeders;

use App\Models\Gym;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ChisinauGymLocationsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        abort_unless(app()->environment(['local', 'testing']), 403);

        $locations = [
            ['McDermott Ltd Fitness', 'Botanica', 'bd. Decebal, Botanica', 47.0028, 28.8475],
            ['Bradtke-Wilderman Fitness', 'Botanica', 'str. Trandafirilor, Botanica', 46.9956, 28.8584],
            ['Fitline Botanica', 'Botanica', 'bd. Dacia 24', 46.9888, 28.8668],
            ['Fitline Centru', 'Centru', 'str. București 62', 47.0245, 28.8323],
            ['Fitline Râșcani', 'Râșcani', 'bd. Moscova 12', 47.0506, 28.8564],
        ];

        DB::transaction(function () use ($locations): void {
            foreach ($locations as [$name, $area, $address, $latitude, $longitude]) {
                Gym::query()->where('name', $name)->where('city', 'Chișinău')
                    ->whereHas('owner', fn (Builder $query): Builder => $query->where('name', 'Proprietar Fitline Demo'))
                    ->update(['area' => $area, 'address' => $address, 'latitude' => $latitude, 'longitude' => $longitude]);
            }
        });
    }
}
