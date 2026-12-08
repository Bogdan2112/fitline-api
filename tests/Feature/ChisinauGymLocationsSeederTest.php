<?php

namespace Tests\Feature;

use App\Models\Gym;
use App\Models\User;
use Database\Seeders\ChisinauGymLocationsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ChisinauGymLocationsSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_coordinates_only_update_demo_gyms_in_chisinau_and_can_be_seeded_again(): void
    {
        $owner = User::factory()->create(['name' => 'Proprietar Fitline Demo']);
        $demo = Gym::factory()->for($owner, 'owner')->create(['name' => 'Fitline Centru', 'area' => 'Botanica']);
        $otherOwner = Gym::factory()->create(['name' => 'Fitline Centru']);
        $otherCity = Gym::factory()->for($owner, 'owner')->create(['name' => 'Fitline Botanica', 'city' => 'Bălți']);

        $this->seed(ChisinauGymLocationsSeeder::class);
        $this->seed(ChisinauGymLocationsSeeder::class);

        $this->assertDatabaseHas('gyms', ['id' => $demo->id, 'area' => 'Centru', 'address' => 'str. București 62', 'latitude' => 47.0245, 'longitude' => 28.8323]);
        $this->assertDatabaseHas('gyms', ['id' => $otherOwner->id, 'latitude' => null, 'longitude' => null]);
        $this->assertDatabaseHas('gyms', ['id' => $otherCity->id, 'latitude' => null, 'longitude' => null]);
        $this->assertDatabaseCount('gyms', 3);
    }
}
