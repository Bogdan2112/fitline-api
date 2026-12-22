<?php

namespace Tests\Feature;

use App\Models\Gym;
use App\Models\GymOpeningHour;
use App\Models\GymVisit;
use App\Models\Membership;
use App\Models\MembershipPlan;
use App\Models\Trainer;
use App\Models\TrainingSchedule;
use App\Models\TrainingSession;
use App\Models\User;
use App\Services\BookingService;
use App\Services\Crm\Access;
use Carbon\CarbonImmutable;
use Database\Seeders\CrmDemoSeeder;
use Database\Seeders\CrmTrainerDemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CrmTrainerTest extends TestCase
{
    use RefreshDatabase;

    public function test_manager_can_assign_an_available_profile_but_cannot_give_the_trainer_team_access(): void
    {
        $gym = $this->setupGym();
        $manager = User::factory()->create();
        $url = route('crm.team', $gym);
        $this->actingAs($gym->owner)->post($url, ['email' => $manager->email, 'role' => 'manager', 'permissions' => ['team']])->assertSessionHasNoErrors();
        $trainer = Trainer::factory()->for($gym)->create();
        $user = User::factory()->create();
        $input = ['trainer_id' => $trainer->id, 'email' => $user->email, 'role' => 'trainer', 'permissions' => ['schedule']];
        $this->actingAs($manager)->post($url, ['permissions' => ['schedule', 'team']] + $input)->assertForbidden();
        $this->post($url, $input)->assertSessionHasNoErrors();
        $this->post($url, ['email' => User::factory()->create()->email] + $input)->assertSessionHasErrors('trainer_id');
        $this->get(route('crm.gym', [$gym, 'schedule']))->assertOk()->assertSee($trainer->name);
        $this->actingAs($user)->get(route('crm.gym', [$gym, 'schedule']))->assertViewHas('suggestions', fn ($times) => $times['2026-12-14'] === '08:15');
    }

    public function test_coach_working_in_two_locations_cannot_be_double_booked_or_leak_the_other_agenda(): void
    {
        $gym = $this->setupGym();
        $second = $this->setupGym();
        $coach = $this->assign($gym);
        $this->assign($second, $coach);
        $firstMember = $this->member($gym, 'Membru privat');
        $secondMember = $this->member($second);
        $this->actingAs($coach)->post(route('crm.trainer.store', $gym), $this->slot($firstMember))->assertSessionHasNoErrors();
        $this->post(route('crm.trainer.store', $second), $this->slot($secondMember))->assertSessionHasErrors('time');
        $this->post(route('crm.trainer.store', $second), $this->slot($secondMember, '17:30'))->assertSessionHasNoErrors();
        $this->get(route('crm.gym', [$second, 'schedule']))->assertOk()->assertSee('Ana Test')->assertDontSee('Membru privat');
    }

    public function test_demo_has_one_trainer_with_classes_and_personal_appointments_after_repeated_seeding(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-15 10:00', 'Europe/Chisinau'));
        $this->seed(CrmDemoSeeder::class);
        $this->seed(CrmTrainerDemoSeeder::class);
        $this->seed(CrmTrainerDemoSeeder::class);
        $this->assertDatabaseCount('trainers', 1);
        $coach = User::where('email', CrmTrainerDemoSeeder::EMAIL)->sole();
        $this->actingAs($coach)->get(route('crm.gym', [Gym::sole(), 'schedule']))->assertOk()
            ->assertSee('Mobilitate')->assertSee('16:00–17:30')->assertDontSee('Statistici');
    }

    private function setupGym(): Gym
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-14 08:00', 'Europe/Chisinau'));
        $gym = Gym::factory()->create();
        GymOpeningHour::factory()->for($gym)->create(['day_of_week' => 1, 'opens_at' => '06:00', 'closes_at' => '22:00']);
        $gym->owner->assignRole(Role::findOrCreate(Access::OWNER));

        return $gym;
    }

    private function assign(Gym $gym, ?User $coach = null, array $fields = []): User
    {
        $coach ??= User::factory()->create();
        $this->actingAs($gym->owner)->post(route('crm.team', $gym), $fields + [
            'role' => 'trainer', 'email' => $coach->email, 'permissions' => ['schedule'],
        ])->assertSessionHasNoErrors()->assertRedirect();

        return $coach;
    }

    private function member(Gym $gym, string $name = 'Ana Test'): User
    {
        $member = User::factory()->create(['name' => $name]);
        $plan = MembershipPlan::factory()->for($gym)->create(['allowed_days' => [1], 'access_ends_at' => null]);
        Membership::factory()->for($member)->forPlan($plan, CarbonImmutable::now('UTC'))->create();

        return $member;
    }

    private function slot(User $member, string $time = '16:00'): array
    {
        return ['members' => [$member->id], 'date' => '2026-12-14', 'time' => $time];
    }

    public function test_existing_profile_combines_classes_and_private_sessions_in_local_time(): void
    {
        $gym = $this->setupGym();
        $trainer = Trainer::factory()->for($gym)->create();
        $coach = $this->assign($gym, fields: ['trainer_id' => $trainer->id]);
        $start = CarbonImmutable::parse('2026-12-14 13:00', 'UTC');
        TrainingSession::factory()->for($gym)->for($trainer)->create(['starts_at' => $start, 'ends_at' => $start->addHour(), 'name' => 'Spin de luni']);
        $ana = $this->member($gym, 'Ana <test>');
        $dan = $this->member($gym, 'Dan Test');
        $data = $this->slot($ana);
        $data['members'][] = $dan->id;

        $this->actingAs($coach)->get(route('crm.gym', [$gym]))->assertRedirectToRoute('crm.gym', [$gym, 'schedule']);
        $this->post(route('crm.trainer.store', $gym), $data)->assertSessionHasNoErrors()->assertRedirect();
        $this->assertDatabaseHas('personal_sessions', ['trainer_id' => $trainer->id, 'starts_at' => '2026-12-14 14:00:00', 'ends_at' => '2026-12-14 15:30:00']);
        $this->assertDatabaseCount('personal_session_members', 2);
        $this->get(route('crm.gym', [$gym, 'schedule']))->assertOk()->assertSee('Orarul meu')->assertSee('Spin de luni')
            ->assertSee('16:00–17:30')->assertSee('Ana <test>')->assertDontSee('Ana <test>', false)->assertSee('Dan Test')->assertDontSee('Contracte');
        $this->get(route('crm.gym', [$gym, 'schedule', 'week' => '2026-12-21']))->assertOk()->assertDontSee('Dan Test');
        $this->actingAs($gym->owner)->get(route('crm.gym', [$gym, 'schedule']))->assertOk()->assertSee('Dan Test')->assertDontSee('new-training');
        $this->get(route('crm.gym', [$gym, 'team']))->assertOk()->assertSee($trainer->name);
    }

    public function test_foreign_members_profiles_and_privileged_pages_are_unavailable(): void
    {
        $gym = $this->setupGym();
        $other = Gym::factory()->create();
        $foreignProfile = Trainer::factory()->for($other)->create();
        $coach = $this->assign($gym);
        $local = $this->member($gym);
        $foreign = $this->member($other);
        $this->actingAs($gym->owner)->post(route('crm.team', $gym), ['role' => 'trainer', 'trainer_id' => $foreignProfile->id, 'permissions' => ['schedule'], 'email' => $coach->email])->assertNotFound();
        $this->actingAs($coach)->getJson(route('crm.trainer.members', [$gym, 'q' => 'Ana']))->assertExactJson([['id' => $local->id, 'name' => $local->name]]);
        $this->get(route('crm.gym', [$gym, 'stats']))->assertForbidden();
        $this->get(route('crm.gym', [$gym, 'team']))->assertForbidden();
        $this->get(route('crm.gym', [$gym, 'schedule', 'trainer' => $foreignProfile->id]))->assertNotFound();
        $this->get(route('crm.gym', [$other, 'schedule']))->assertNotFound();
        $this->post(route('crm.trainer.store', $gym), $this->slot($foreign))->assertSessionHasErrors('members');
        $this->post(route('crm.trainer.store', $gym), $this->slot($local) + ['duration' => 15])->assertSessionHasErrors('duration');
        $this->actingAs($gym->owner)->post(route('crm.trainer.store', $gym), $this->slot($local))->assertForbidden();
        $this->assertDatabaseEmpty('personal_sessions');
    }

    public function test_shift_membership_and_recurring_class_constrain_the_full_interval(): void
    {
        $gym = $this->setupGym();
        $hours = array_fill(1, 7, ['from' => null, 'to' => null]);
        $hours[1] = ['from' => '10:00', 'to' => '18:00'];
        $coach = $this->assign($gym, fields: ['custom_hours' => 1, 'hours' => $hours]);
        TrainingSchedule::factory()->for($gym)->for($gym->trainers()->sole())->create(['starts_at' => '12:00:00']);
        $member = $this->member($gym);
        $this->actingAs($coach);
        foreach (['07:00', '09:50', '11:30', '17:00', '21:00'] as $time) {
            $this->post(route('crm.trainer.store', $gym), $this->slot($member, $time))->assertSessionHasErrors('time');
        }
        $member->memberships()->update(['access_ends_at' => '17:00']);
        $this->post(route('crm.trainer.store', $gym), $this->slot($member))->assertSessionHasErrors('members');
        $this->assertDatabaseEmpty('personal_sessions');
        $this->post(route('crm.trainer.store', $gym), $this->slot($member, '15:30'))->assertSessionHasNoErrors();
        $this->assertDatabaseCount('personal_sessions', 1);
    }

    public function test_overlaps_are_blocked_and_only_the_assigned_trainer_can_cancel(): void
    {
        $gym = $this->setupGym();
        $coach = $this->assign($gym);
        $second = $this->assign($gym);
        $member = $this->member($gym);
        $other = $this->member($gym, 'Bogdan');
        $url = route('crm.trainer.store', $gym);
        $this->actingAs($coach)->post($url, $this->slot($member))->assertSessionHasNoErrors();
        $this->post($url, $this->slot($other, '17:29'))->assertSessionHasErrors('time');
        $id = DB::table('personal_sessions')->sole()->id;
        $this->actingAs($second)->post($url, $this->slot($member))->assertSessionHasErrors('time');
        $this->get(route('crm.gym', [$gym, 'schedule']))->assertOk()->assertDontSee($member->name);
        $this->delete(route('crm.trainer.cancel', [$gym, $id]))->assertNotFound();
        $this->actingAs($coach)->delete(route('crm.trainer.cancel', [$gym, $id]))->assertSessionHasNoErrors();
        $this->post($url, $this->slot($member))->assertSessionHasNoErrors();
        $this->actingAs($gym->owner)->delete(route('crm.remove', [$gym, $coach->id]))->assertRedirect();
        $this->assertSame(0, DB::table('personal_sessions')->whereNull('cancelled_at')->count());
        $this->actingAs($coach)->get(route('crm.gym', [$gym, 'schedule']))->assertNotFound();
    }

    public function test_personal_training_and_member_class_reservations_exclude_each_other(): void
    {
        $gym = $this->setupGym();
        $coach = $this->assign($gym);
        $member = $this->member($gym);
        $start = CarbonImmutable::parse('2026-12-14 14:00', 'UTC');
        $class = TrainingSession::factory()->for($gym)->create(['starts_at' => $start, 'ends_at' => $start->addHour()]);
        $service = app(BookingService::class);
        $contract = $member->memberships()->sole();
        $booking = $service->create($member, $class, $contract->id);
        $this->actingAs($coach)->post(route('crm.trainer.store', $gym), $this->slot($member))->assertSessionHasErrors('time');
        $service->cancel($member, $booking->id);
        $this->post(route('crm.trainer.store', $gym), $this->slot($member))->assertSessionHasNoErrors();
        $this->actingAs($member, 'sanctum')->postJson("/api/v1/gyms/{$gym->id}/training-sessions/{$class->id}/bookings", ['membership_id' => $contract->id])
            ->assertUnprocessable()->assertJsonValidationErrors('training_session');
    }

    public function test_frequency_groups_entries_by_local_hour_and_hides_names_without_reception(): void
    {
        $gym = $this->setupGym();
        $member = $this->member($gym);
        $staff = User::factory()->create();
        GymVisit::factory()->for($gym)->for($member)->create(['checked_in_at' => now('UTC')->subMinutes(20)]);
        $this->actingAs($gym->owner)->post(route('crm.team', $gym), ['email' => $staff->email, 'role' => 'staff', 'permissions' => ['stats']])->assertSessionHasNoErrors();
        $url = route('crm.gym', [$gym, 'stats', 'section' => 'visits']);
        $this->get($url)->assertOk()->assertSee('07:00')->assertSee('Ana Test')->assertViewHas('peaks', [7 => 1]);
        $this->actingAs($staff)->get($url)->assertOk()->assertDontSee('Ana Test');
        foreach (['plans', 'revenue', 'summary'] as $section) {
            $this->get(route('crm.gym', [$gym, 'stats', 'section' => $section]))->assertOk();
        }
    }
}
