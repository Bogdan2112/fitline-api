<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Gym;
use App\Models\Trainer;
use App\Models\TrainingSession;
use App\Models\User;
use Database\Seeders\TrainerSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TrainerSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_profiles_have_distinct_classes_are_repeatable_and_preserve_bookings_and_unrelated_data(): void
    {
        $this->travelTo(now()->setDate(2026, 12, 8)->setTime(8, 0));
        Storage::fake('public');
        $owner = User::factory()->create(['name' => 'Proprietar Fitline Demo']);
        $gym = Gym::factory()->for($owner, 'owner')->create();
        $functional = TrainingSession::factory()->for($gym)->create(['name' => 'Functional Strength', 'description' => 'Clasă demonstrativă. Antrenor: Elena Moraru.']);
        $booked = TrainingSession::factory()->for($gym)->create(['name' => 'Pilates Reformer', 'description' => 'Clasă demonstrativă. Antrenor: Elena Moraru.']);
        $booking = Booking::factory()->for(User::factory())->for($booked, 'trainingSession')->create();
        $unrelated = TrainingSession::factory()->create();
        $custom = TrainingSession::factory()->for($gym)->create(['description' => 'Clasă reală a sălii.']);

        $this->seed(TrainerSeeder::class);
        $sessionCount = TrainingSession::query()->count();
        $scheduleCount = $gym->trainingSchedules()->count();
        $this->seed(TrainerSeeder::class);

        $this->assertDatabaseCount('trainers', 6);
        $this->assertSame($sessionCount, TrainingSession::query()->count());
        $this->assertSame($scheduleCount, $gym->trainingSchedules()->count());
        $this->assertSame('Andrei Rusu', $functional->fresh()->trainer->name);
        $this->assertSame('Elena Moraru', $booked->fresh()->trainer->name);
        $this->assertModelExists($booking);
        $this->assertNull($unrelated->fresh()->trainer_id);
        $this->assertNull($custom->fresh()->trainer_id);
        $elena = Trainer::query()->where('name', 'Elena Moraru')->sole();
        $ana = Trainer::query()->where('name', 'Ana Popa')->sole();
        $this->assertSame(['Yoga', 'Mobilitate', 'Stretching'], $elena->specialties);
        $this->assertSame(['Pilates Reformer'], $ana->trainingSchedules()->pluck('name')->unique()->values()->all());
        $this->assertSame(['Yoga & Mobility', 'Stretching'], $elena->trainingSchedules()->orderBy('id')->pluck('name')->all());
        $this->assertGreaterThan(0, $ana->trainingSessions()->where('starts_at', '>', now())->count());
        Storage::disk('public')->assertExists($elena->photo_path);
    }
}
