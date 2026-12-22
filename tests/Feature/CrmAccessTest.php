<?php

namespace Tests\Feature;

use App\Models\Gym;
use App\Models\MembershipPlan;
use App\Models\User;
use App\Services\Crm\Access;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CrmAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_setup_code_works_once_and_login_requires_a_crm_role(): void
    {
        $this->get('/crm')->assertRedirectToRoute('crm.login');
        $this->get('/crm/login')->assertOk()->assertSee('Cod de activare');
        $ordinary = User::factory()->create();
        $this->post('/crm/login', ['email' => $ordinary->email, 'password' => 'password'])->assertSessionHasErrors('email');
        $this->assertGuest();

        $email = 'setup@example.org';
        $this->assertSame(0, Artisan::call('crm:admin', ['email' => $email, '--create' => true]));
        $original = trim(Artisan::output());
        $this->assertSame(0, Artisan::call('crm:admin', ['email' => $email, '--code' => true]));
        $password = 'local-testing-only';
        $data = compact('email', 'password') + ['password_confirmation' => $password, 'token' => trim(Artisan::output())];
        $this->post('/crm/activate', ['token' => $original] + $data)->assertSessionHasErrors('email')->assertSessionMissing('_old_input.token');
        $this->post('/crm/activate', $data)->assertSessionHasNoErrors()->assertRedirectToRoute('crm.login');
        $this->post('/crm/activate', $data)->assertSessionHasErrors(['email' => 'Cod de activare incorect sau expirat.']);
        $this->post('/crm/login', compact('email', 'password'))->assertRedirectToRoute('crm.home');
        $this->get('/crm')->assertOk()->assertSee('Super admin');
        $this->post('/crm/logout')->assertRedirectToRoute('crm.login');
        $this->assertGuest();
    }

    public function test_only_admin_can_grant_owner_and_owner_cannot_create_for_another_account(): void
    {
        $admin = User::factory()->create();
        $owner = User::factory()->create();
        $this->artisan('crm:admin', ['email' => $admin->email])->assertSuccessful();
        $this->actingAs($admin->fresh())->post('/crm/owners', ['email' => $owner->email])->assertRedirect();
        $this->actingAs($owner->fresh())->post('/crm/owners', ['email' => $admin->email])->assertForbidden();
        $this->post('/crm/gyms', ['owner_id' => $admin->id, 'name' => '<script>gym</script>', 'city' => 'Chișinău', 'address' => 'Centru',
            'timezone' => 'Europe/Chisinau', 'opens_at' => '08:00', 'closes_at' => '20:00'])->assertSessionHasNoErrors();
        $gym = Gym::sole();
        $this->assertSame($owner->id, $gym->owner_id);
        $this->assertSame(7, $gym->openingHours()->count());
        $this->get('/crm')->assertOk()->assertSee('<script>gym</script>')->assertDontSee('<script>gym</script>', false);

        $hours = array_fill(1, 7, ['opens_at' => '09:00', 'closes_at' => '21:00']);
        $hours[7] = ['opens_at' => null, 'closes_at' => null];
        $this->put(route('crm.update', $gym), $gym->only('name', 'city', 'address') + ['hours' => $hours, 'is_active' => 1])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('gym_opening_hours', ['gym_id' => $gym->id, 'day_of_week' => 7, 'opens_at' => null]);
        $this->actingAs($admin->fresh())->post('/crm/owners', ['email' => $owner->email, 'revoke' => 1])->assertRedirect();
        $this->actingAs($owner->fresh())->get(route('crm.gym', [$gym, 'stats']))->assertNotFound();
    }

    public function test_owners_cannot_read_or_write_other_gyms_or_use_foreign_item_ids(): void
    {
        $own = Gym::factory()->create();
        $other = Gym::factory()->create(['name' => 'Foreign private club']);
        $plan = MembershipPlan::factory()->for($other)->create();
        $this->actingAs($own->owner->assignRole(Role::findOrCreate(Access::OWNER)));
        $this->get('/crm')->assertOk()->assertDontSee($other->name);
        $this->get(route('crm.gym', [$other, 'stats']))->assertNotFound();
        $this->post(route('crm.team', $other))->assertNotFound();
        $this->patch(route('crm.toggle', [$own, 'plan', $plan]), ['active' => 0])->assertNotFound();
        $this->assertTrue($plan->fresh()->is_active);
    }

    public function test_delegation_is_limited_by_location_rank_and_actual_grants_and_revocation_is_immediate(): void
    {
        $gym = Gym::factory()->create();
        $manager = User::factory()->create();
        $staff = User::factory()->create();
        $team = route('crm.team', $gym);
        $this->actingAs($gym->owner->assignRole(Role::findOrCreate(Access::OWNER)));
        $this->post($team, ['email' => $manager->email, 'role' => 'manager', 'permissions' => ['team', 'reception']])->assertSessionHasNoErrors();
        $this->actingAs($manager)->get(route('crm.gym', [$gym, 'team']))->assertOk();
        $this->post($team, ['email' => $staff->email, 'role' => 'manager', 'permissions' => ['reception']])->assertForbidden();
        $this->post($team, ['email' => $staff->email, 'role' => 'staff', 'permissions' => ['desk']])->assertForbidden();
        $this->post($team, ['email' => $manager->email, 'role' => 'staff', 'permissions' => ['reception']])->assertForbidden();
        $this->post($team, ['email' => $staff->email, 'role' => 'staff', 'permissions' => ['reception']])->assertSessionHasNoErrors();
        $this->get(route('crm.gym', [$gym, 'team']))->assertOk()->assertSee($staff->email);
        $this->actingAs($staff)->get(route('crm.gym', [$gym, 'reception']))->assertOk()->assertDontSee('Contracte');
        $this->get(route('crm.gym', [$gym, 'stats']))->assertForbidden();
        $this->post(route('crm.sell', $gym))->assertForbidden();
        $this->actingAs($manager)->delete(route('crm.remove', [$gym, $staff]))->assertRedirect();
        $this->actingAs($staff)->get(route('crm.gym', [$gym, 'reception']))->assertNotFound();
    }
}
