<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Gym;
use App\Models\Trainer;
use App\Models\TrainingSession;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TrainerApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_read_trainer_profiles_or_schedules(): void
    {
        $trainer = Trainer::factory()->create();
        $params = ['gym' => $trainer->gym_id, 'trainer' => $trainer];

        $this->getJson(route('trainers.index', $params))->assertUnauthorized();
        $this->getJson(route('trainers.show', $params))->assertUnauthorized();
        $this->getJson(route('trainers.training-sessions', $params))->assertUnauthorized();
    }

    public function test_lists_only_active_trainers_in_the_selected_gym_and_returns_profile_fields(): void
    {
        $trainer = Trainer::factory()->create(['name' => 'Ana Popa']);
        Trainer::factory()->for($trainer->gym)->create(['is_active' => false]);
        Trainer::factory()->create();
        Sanctum::actingAs(User::factory()->create());
        $params = ['gym' => $trainer->gym_id, 'trainer' => $trainer];

        $this->getJson(route('trainers.index', $params))->assertOk()
            ->assertJsonPath('data.*.id', [$trainer->id])->assertJsonPath('meta.total', 1);
        $this->getJson(route('trainers.show', $params))->assertOk()
            ->assertJsonPath('data.name', 'Ana Popa')->assertJsonPath('data.gym_id', $trainer->gym_id)
            ->assertJsonPath('data.headline', $trainer->headline)->assertJsonPath('data.bio', $trainer->bio)
            ->assertJsonPath('data.specialties', ['Yoga', 'Pilates'])->assertJsonPath('data.experience_years', 8)
            ->assertJsonPath('data.photo_url', null)->assertJsonMissingPath('data.photo_path');
    }

    public function test_profiles_and_schedules_hide_foreign_and_inactive_trainers_and_inactive_gyms(): void
    {
        $trainer = Trainer::factory()->create();
        $foreignGym = Gym::factory()->create();
        Sanctum::actingAs(User::factory()->create());

        foreach (['trainers.show', 'trainers.training-sessions'] as $route) {
            $this->getJson(route($route, ['gym' => $foreignGym, 'trainer' => $trainer]))->assertNotFound();
        }
        $trainer->update(['is_active' => false]);
        foreach (['trainers.show', 'trainers.training-sessions'] as $route) {
            $this->getJson(route($route, ['gym' => $trainer->gym_id, 'trainer' => $trainer]))->assertNotFound();
        }
        $trainer->update(['is_active' => true]);
        $trainer->gym->update(['is_active' => false]);
        foreach (['trainers.index', 'trainers.show', 'trainers.training-sessions'] as $route) {
            $this->getJson(route($route, ['gym' => $trainer->gym_id, 'trainer' => $trainer]))->assertNotFound();
        }
    }

    public function test_schedule_filters_by_trainer_id_and_local_week_with_real_places_and_pagination(): void
    {
        $this->travelTo(now()->setDate(2026, 12, 6)->setTime(20, 0));
        $gym = Gym::factory()->create(['timezone' => 'Europe/Chisinau']);
        $trainer = Trainer::factory()->for($gym)->create();
        $first = TrainingSession::factory()->for($gym)->for($trainer)->create(['starts_at' => '2026-12-06 22:00:00', 'ends_at' => '2026-12-06 23:00:00']);
        $last = TrainingSession::factory()->for($gym)->for($trainer)->create(['starts_at' => '2026-12-13 21:59:00', 'ends_at' => '2026-12-13 22:59:00']);
        TrainingSession::factory()->for($gym)->for($trainer)->create(['starts_at' => '2026-12-13 22:00:00']);
        TrainingSession::factory()->for($gym)->for($trainer)->create(['starts_at' => '2026-12-06 21:59:00']);
        TrainingSession::factory()->for($gym)->for($trainer)->cancelled()->create(['starts_at' => '2026-12-09 10:00:00']);
        TrainingSession::factory()->for($gym)->create(['starts_at' => '2026-12-09 10:00:00', 'description' => 'Antrenor: '.$trainer->name.'.']);
        $other = Trainer::factory()->create(['name' => $trainer->name]);
        TrainingSession::factory()->for($other->gym)->for($other)->create(['starts_at' => '2026-12-09 10:00:00']);
        Booking::factory()->for(User::factory())->for($first, 'trainingSession')->create();
        Sanctum::actingAs(User::factory()->create());
        $params = ['gym' => $gym, 'trainer' => $trainer, 'week' => '2026-12-09', 'per_page' => 1];

        $this->getJson(route('trainers.training-sessions', $params))->assertOk()
            ->assertJsonPath('data.*.id', [$first->id])->assertJsonPath('data.0.trainer.id', $trainer->id)
            ->assertJsonPath('data.0.available_places', 14)->assertJsonPath('meta.total', 2);
        $this->getJson(route('trainers.training-sessions', [...$params, 'page' => 2]))->assertOk()->assertJsonPath('data.*.id', [$last->id]);
        $this->travelTo(now()->setDate(2026, 12, 7)->setTime(0, 0));
        $this->getJson(route('trainers.training-sessions', $params))->assertOk()->assertJsonPath('data.*.id', [$last->id])->assertJsonPath('meta.total', 1);
        $this->getJson(route('training-sessions.show', ['gym' => $gym, 'trainingSession' => $first]))->assertOk()
            ->assertJsonPath('data.trainer_id', $trainer->id)->assertJsonPath('data.trainer.name', $trainer->name);
    }

    public function test_schedule_validates_week_and_conflicting_filters(): void
    {
        $trainer = Trainer::factory()->create();
        Sanctum::actingAs(User::factory()->create());
        $params = ['gym' => $trainer->gym_id, 'trainer' => $trainer];

        $this->getJson(route('trainers.training-sessions', [...$params, 'week' => '2026-02-30']))
            ->assertUnprocessable()->assertJsonValidationErrors('week');
        $this->getJson(route('trainers.training-sessions', [...$params, 'week' => '2026-12-07', 'date' => '2026-12-08']))
            ->assertUnprocessable()->assertJsonValidationErrors('date');
    }
}
