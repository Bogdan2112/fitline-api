<?php

namespace Tests\Feature;

use App\Models\Gym;
use App\Models\GymOpeningHour;
use App\Models\GymVisit;
use App\Models\Membership;
use App\Models\MembershipPlan;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GymVisitApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_read_occupancy_or_change_visits(): void
    {
        $gym = Gym::factory()->create();

        $this->getJson("/api/v1/gyms/{$gym->id}/occupancy")->assertUnauthorized();
        $this->postJson("/api/v1/gyms/{$gym->id}/visit")->assertUnauthorized();
        $this->deleteJson("/api/v1/gyms/{$gym->id}/visit")->assertUnauthorized();
    }

    public function test_two_members_increase_occupancy_and_repeated_entry_does_not_double_count(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-07 15:00', 'Europe/Chisinau'));
        $gym = $this->openGym();
        $first = User::factory()->create();
        $second = User::factory()->create();
        $this->giveMembership($first, $gym);
        $this->giveMembership($second, $gym);
        $visit = "/api/v1/gyms/{$gym->id}/visit";

        $this->actingAs($first)->postJson($visit)->assertOk()
            ->assertJsonPath('data.count', 1)->assertJsonPath('data.is_inside', true)
            ->assertJsonPath('data.percentage', 3);
        $this->postJson($visit)->assertOk()->assertJsonPath('data.count', 1);
        $this->actingAs($second)->postJson($visit)->assertOk()
            ->assertJsonPath('data.count', 2)->assertJsonPath('data.percentage', 7);

        $this->actingAs($first)->deleteJson($visit)->assertOk()
            ->assertJsonPath('data.count', 1)->assertJsonPath('data.is_inside', false);
        $this->deleteJson($visit)->assertOk()->assertJsonPath('data.count', 1);
        $this->actingAs($second)->getJson("/api/v1/gyms/{$gym->id}/occupancy")->assertOk()
            ->assertJsonPath('data.count', 1)->assertJsonPath('data.is_inside', true);
        $this->assertDatabaseCount('gym_visits', 2);
    }

    public function test_local_demo_occupancy_is_stable_without_counting_simulated_visits(): void
    {
        $this->app->detectEnvironment(fn (): string => 'local');
        $owner = User::factory()->create(['name' => 'Proprietar Fitline Demo']);
        $gym = Gym::factory()->for($owner, 'owner')->create(['name' => 'Fitline Bălți']);
        $path = "/api/v1/gyms/{$gym->id}/occupancy";
        $this->actingAs(User::factory()->create());

        $initial = $this->getJson($path)->assertOk()->assertJsonPath('data.count', 0);

        $percentage = $initial->json('data.percentage');
        $this->assertGreaterThan(0, $percentage);
        $this->getJson($path)->assertOk()->assertJsonPath('data.percentage', $percentage);
    }

    public function test_entry_requires_access_to_the_requested_gym(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-07 15:00', 'Europe/Chisinau'));
        $gym = $this->openGym();
        $member = User::factory()->create();
        $this->giveMembership($member, $this->openGym());

        $this->actingAs($member)->postJson("/api/v1/gyms/{$gym->id}/visit")->assertUnprocessable()
            ->assertJsonValidationErrors('visit');

        $this->assertDatabaseEmpty('gym_visits');
    }

    public function test_occupancy_drops_at_the_membership_cutoff_in_gym_local_time(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-07 15:55', 'Europe/Chisinau'));
        $gym = $this->openGym();
        $member = User::factory()->create();
        $this->giveMembership($member, $gym, '16:00');
        $visit = "/api/v1/gyms/{$gym->id}/visit";

        $this->actingAs($member)->postJson($visit)->assertOk()->assertJsonPath('data.count', 1);
        $this->travel(5)->minutes();
        $this->getJson("/api/v1/gyms/{$gym->id}/occupancy")->assertOk()
            ->assertJsonPath('data.count', 0)->assertJsonPath('data.is_inside', false);
        $this->postJson($visit)->assertUnprocessable()->assertJsonValidationErrors('visit');

        $this->assertDatabaseCount('gym_visits', 1);
    }

    public function test_a_member_already_inside_one_gym_cannot_enter_another(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-07 15:00', 'Europe/Chisinau'));
        $gym = $this->openGym();
        $other = $this->openGym();
        $member = User::factory()->create();
        $this->giveMembership($member, $other);
        GymVisit::factory()->for($gym)->for($member)->create();

        $this->actingAs($member)->postJson("/api/v1/gyms/{$other->id}/visit")->assertUnprocessable()
            ->assertJsonValidationErrors('visit');
        $this->getJson("/api/v1/gyms/{$other->id}/occupancy")->assertOk()
            ->assertJsonPath('data.count', 0)->assertJsonPath('data.is_inside', false);
    }

    private function openGym(): Gym
    {
        $gym = Gym::factory()->create(['timezone' => 'Europe/Chisinau']);
        GymOpeningHour::factory()->for($gym)->create([
            'day_of_week' => 1, 'opens_at' => '07:00', 'closes_at' => '22:00',
        ]);

        return $gym;
    }

    private function giveMembership(User $user, Gym $gym, ?string $cutoff = null): void
    {
        $plan = MembershipPlan::factory()->for($gym)->create([
            'allowed_days' => [1], 'access_ends_at' => $cutoff,
        ]);

        Membership::factory()->for($user)->forPlan($plan, CarbonImmutable::now('UTC')->subDay())->create();
    }
}
