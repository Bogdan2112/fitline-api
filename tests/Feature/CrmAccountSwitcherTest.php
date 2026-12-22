<?php

namespace Tests\Feature;

use App\Models\Gym;
use App\Models\User;
use App\Services\Crm\Access;
use App\Services\Crm\DemoAccounts;
use App\Services\Crm\DemoWorkspace;
use Database\Seeders\CrmDemoSeeder;
use Database\Seeders\CrmTrainerDemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CrmAccountSwitcherTest extends TestCase
{
    use RefreshDatabase;

    private Gym $gym;

    private User $coach;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([CrmDemoSeeder::class, CrmTrainerDemoSeeder::class]);
        $this->gym = Gym::sole();
        $this->coach = User::where('email', CrmTrainerDemoSeeder::EMAIL)->sole();
        config(['services.crm_demo_switch_gym_id' => $this->gym->id, 'database.connections.crm_demo.database' => ':memory:']);
    }

    public function test_switch_replaces_the_session_and_keeps_only_pages_allowed_to_the_new_account(): void
    {
        $manager = User::where('email', 'echipa1@puls-demo.example')->sole();
        $cashier = User::where('email', 'echipa3@puls-demo.example')->sole();
        $schedule = route('crm.gym', [$this->gym, 'schedule']);
        $this->actingAs($this->coach)->get($schedule)->assertOk()->assertSee('Schimbă contul')
            ->assertSeeInOrder(['Alex Rusu', 'Elena Cojocaru', 'Victor Lupu', 'Diana Rotaru', 'Mihai Grosu', 'Ana Ciobanu', 'Radu Pavel']);
        $this->withSession(['old' => true])->post(route('crm.switch'), ['user_id' => $manager->id, 'page' => 'schedule'])
            ->assertRedirect($schedule)->assertSessionMissing('old');
        $this->assertAuthenticatedAs($manager);
        $this->get(route('crm.gym', [$this->gym, 'team']))->assertOk();
        $this->post(route('crm.switch'), ['user_id' => $cashier->id, 'page' => 'team'])
            ->assertRedirect(route('crm.gym', [$this->gym, 'desk']));
        $this->assertAuthenticatedAs($cashier);
        $this->get($schedule)->assertForbidden();
        $this->get(route('crm.gym', [$this->gym, 'team']))->assertForbidden();
        $this->post(route('crm.switch'), ['user_id' => $this->coach->id])->assertRedirect($schedule);
        $this->assertAuthenticatedAs($this->coach);
        $this->assertDatabaseHas('crm_events', ['actor_id' => $cashier->id, 'gym_id' => $this->gym->id, 'action' => 'Schimbare cont demo']);
    }

    public function test_coach_can_use_the_admin_workspace_then_return_without_gaining_a_role(): void
    {
        $this->artisan('crm:prepare-demo')->assertSuccessful();
        $other = Gym::factory()->create();
        $other->owner->assignRole(Access::OWNER);
        $this->actingAs($this->coach)->get(route('crm.home'))->assertSee('Super admin demo');
        $this->post(route('crm.switch'), ['user_id' => 'admin-demo', 'page' => 'schedule'])
            ->assertRedirect(route('crm.home'));
        $this->get(route('crm.home'))->assertOk()->assertSee('Proprietari · 1')
            ->assertSee($this->gym->owner->email)->assertSee($this->gym->name)
            ->assertDontSee($other->owner->email)->assertDontSee($other->name);
        $this->get(route('crm.gym', [$other, 'stats']))->assertNotFound();
        $team = route('crm.gym', [$this->gym, 'team']);
        $this->get($team)->assertOk()->assertSee('Super admin')->assertSee('Setări sală');
        $this->assertAuthenticatedAs($this->coach);
        $this->assertFalse($this->coach->fresh()->hasRole(Access::ADMIN));
        $this->post(route('crm.switch'), ['user_id' => 'exit-demo'])->assertRedirect(route('crm.home'));
        $this->get(route('crm.gym', [$this->gym, 'schedule']))->assertOk()->assertSee('Orarul meu');
        $this->get($team)->assertForbidden();
    }

    public function test_even_a_real_admin_operates_exclusively_on_sandbox_accounts_and_staff(): void
    {
        $this->artisan('crm:prepare-demo')->assertSuccessful();
        $admin = User::factory()->create();
        $admin->assignRole(Role::findOrCreate(Access::ADMIN));
        $other = Gym::factory()->create();
        $other->owner->assignRole(Access::OWNER);
        $this->actingAs($admin)->post(route('crm.switch'), ['user_id' => 'admin-demo'])->assertRedirect(route('crm.home'));
        $this->get(route('crm.home'))->assertOk()->assertDontSee($other->name)->assertDontSee($other->owner->email);
        $this->get(route('crm.gym', [$other, 'audit']))->assertNotFound();
        $this->post(route('crm.owner'), ['email' => $this->gym->owner->email, 'revoke' => 1])->assertSessionHasNoErrors();
        $this->get(route('crm.home'))->assertOk()->assertSee('Proprietari · 0');
        $this->post(route('crm.owner'), ['email' => $this->gym->owner->email])->assertSessionHasNoErrors();
        $this->get(route('crm.home'))->assertOk()->assertSee('Proprietari · 1');
        $coach = User::on('crm_demo')->where('email', CrmTrainerDemoSeeder::EMAIL)->sole();
        $this->delete(route('crm.remove', [$this->gym, $coach->id]))->assertRedirect()->assertSessionHasNoErrors();
        $this->assertDatabaseMissing('crm_staff', ['user_id' => $coach->id], 'crm_demo');
        $this->assertTrue($this->gym->owner->fresh()->hasRole(Access::OWNER));
        $this->assertDatabaseHas('crm_staff', ['gym_id' => $this->gym->id, 'user_id' => $this->coach->id]);
        $this->post(route('crm.switch'), ['user_id' => (string) $admin->id])->assertForbidden();
        $this->post(route('crm.switch'), ['user_id' => 'exit-demo'])->assertRedirect();
        $this->get(route('crm.home'))->assertOk()->assertSee($other->name)->assertSee($other->owner->email);
    }

    public function test_workspace_requires_an_eligible_account_and_is_rechecked_after_activation(): void
    {
        $this->artisan('crm:prepare-demo')->assertSuccessful();
        $user = User::factory()->create();
        $this->actingAs($user)->post(route('crm.switch'), ['user_id' => 'admin-demo'])->assertForbidden();
        $this->actingAs($this->coach)->post(route('crm.switch'), ['user_id' => 'admin-demo'])->assertRedirect();
        config(['services.crm_demo_switch_gym_id' => null]);
        $this->get(route('crm.home'))->assertForbidden();
        $this->get(route('crm.gym', [$this->gym, 'stats']))->assertForbidden();
        $this->post(route('crm.logout'))->assertSessionMissing(DemoWorkspace::SESSION);
    }

    public function test_new_owner_gym_and_employee_persist_only_in_the_demo_and_obey_permissions(): void
    {
        $this->artisan('crm:prepare-demo')->assertSuccessful();
        $real = Gym::factory()->create();
        $this->actingAs($this->coach)->post(route('crm.switch'), ['user_id' => 'admin-demo'])->assertRedirect();
        $email = 'ana.popa@example.test';
        $this->post(route('crm.owner'), ['email' => $email, 'demo_name' => 'Ana Popa'])->assertSessionHasNoErrors();
        $owner = User::on('crm_demo')->where('email', $email)->sole();
        $this->get(route('crm.home'))->assertOk()->assertSee('Ana Popa')->assertSee('Proprietari · 2');
        $this->post(route('crm.create'), ['owner_id' => $owner->id, 'name' => 'Sala Anei', 'city' => 'Chișinău',
            'address' => 'Centru 42', 'timezone' => 'Europe/Chisinau', 'opens_at' => '08:00', 'closes_at' => '22:00'])
            ->assertRedirect(route('crm.gym', [$real->id, 'settings']));
        $this->get(route('crm.gym', [$real->id, 'settings']))->assertOk()->assertSee('Sala Anei')->assertDontSee($real->name);
        $this->post(route('crm.team', $real->id), ['email' => 'casier@example.test', 'role' => 'staff', 'permissions' => ['desk']])
            ->assertRedirect()->assertSessionHasNoErrors();
        $this->assertDatabaseHas('crm_staff', ['gym_id' => $real->id, 'role' => 'staff'], 'crm_demo');
        $this->post(route('crm.switch'), ['user_id' => 'demo-'.$owner->id])->assertRedirect(route('crm.gym', [$real->id, 'stats']));
        $this->get(route('crm.home'))->assertOk()->assertSee('Sala Anei')->assertDontSee($this->gym->name);
        $this->get(route('crm.gym', [$this->gym, 'stats']))->assertNotFound();
        $this->post(route('crm.owner'), ['email' => 'other@example.test'])->assertForbidden();
        $this->post(route('crm.switch'), ['user_id' => 'admin-demo'])->assertRedirect(route('crm.home'));
        $this->post(route('crm.switch'), ['user_id' => 'exit-demo'])->assertRedirect();
        $this->assertDatabaseMissing('users', ['email' => $email]);
        $this->assertDatabaseMissing('users', ['email' => 'casier@example.test']);
        $this->assertDatabaseMissing('gyms', ['name' => 'Sala Anei']);
        $this->assertDatabaseMissing('crm_staff', ['gym_id' => $real->id]);
        $this->artisan('crm:prepare-demo')->assertSuccessful();
        $this->post(route('crm.switch'), ['user_id' => 'admin-demo'])->assertRedirect();
        $this->get(route('crm.home'))->assertOk()->assertSee('Sala Anei');
    }

    public function test_demo_sale_creates_an_isolated_customer_contract_and_audit_record(): void
    {
        $this->artisan('crm:prepare-demo')->assertSuccessful();
        $this->actingAs($this->coach)->post(route('crm.switch'), ['user_id' => 'admin-demo'])->assertRedirect();
        $gym = Gym::on('crm_demo')->sole();
        $plan = $gym->membershipPlans()->active()->firstOrFail();
        $email = 'client.nou@example.test';
        $receipt = fake()->uuid();
        $this->post(route('crm.sell', $gym), ['kind' => 'plan', 'id' => $plan->id, 'email' => $email, 'receipt' => $receipt, 'payment' => 'cash'])
            ->assertRedirect(route('crm.gym', [$gym, 'desk']))->assertSessionHasNoErrors();
        $this->get(route('crm.gym', [$gym, 'contracts', 'q' => $email]))->assertOk()->assertSee($email);
        $admin = User::on('crm_demo')->where('email', DemoWorkspace::ADMIN)->sole();
        $this->assertDatabaseHas('crm_sales', ['receipt' => $receipt, 'cashier_id' => $admin->id], 'crm_demo');
        $this->assertDatabaseHas('crm_events', ['actor_id' => $admin->id, 'action' => 'Vânzare'], 'crm_demo');
        $this->assertDatabaseMissing('users', ['email' => $email]);
        $this->assertDatabaseMissing('crm_sales', ['receipt' => $receipt]);
    }

    public function test_switch_requires_login_localhost_opt_in_and_a_non_production_environment(): void
    {
        $payload = ['user_id' => $this->gym->owner_id];
        $this->post(route('crm.switch'), $payload)->assertRedirect(route('crm.login'));
        $this->actingAs($this->coach)->withServerVariables(['REMOTE_ADDR' => '192.0.2.5'])
            ->post(route('crm.switch'), $payload)->assertForbidden();
        $this->withServerVariables(['REMOTE_ADDR' => '127.0.0.1']);
        config(['services.crm_demo_switch_gym_id' => null]);
        $this->get(route('crm.home'))->assertDontSee('Schimbă contul');
        $this->post(route('crm.switch'), $payload)->assertForbidden();
        config(['services.crm_demo_switch_gym_id' => $this->gym->id]);
        app()->instance('env', 'production');
        $this->get(route('crm.home'))->assertOk()->assertDontSee('Schimbă contul');
        $this->post(route('crm.switch'), $payload + ['_token' => session()->token()])->assertForbidden();
        $this->assertAuthenticatedAs($this->coach);
    }

    public function test_real_revoked_and_multi_gym_accounts_cannot_be_used_even_with_a_forged_id(): void
    {
        $other = Gym::factory()->create();
        $other->owner->assignRole(Access::OWNER);
        $this->actingAs($other->owner)->get(route('crm.home'))->assertOk()->assertDontSee('Schimbă contul');
        $this->post(route('crm.switch'), ['user_id' => $this->gym->owner_id])->assertForbidden();
        $this->actingAs($this->gym->owner)->post(route('crm.switch'), ['user_id' => $other->owner_id])->assertForbidden();
        DB::table('crm_staff')->insert(['gym_id' => $other->id, 'user_id' => $this->coach->id, 'role' => 'staff', 'permissions' => '["desk"]']);
        $this->post(route('crm.switch'), ['user_id' => $this->coach->id])->assertForbidden();
        DB::table('crm_staff')->where('user_id', $this->coach->id)->delete();
        $this->post(route('crm.switch'), ['user_id' => $this->coach->id])->assertForbidden();
        $this->assertAuthenticatedAs($this->gym->owner);
    }

    public function test_only_the_original_super_admin_can_return_across_multiple_switches(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(Role::findOrCreate(Access::ADMIN));
        $this->actingAs($this->coach)->post(route('crm.switch'), ['user_id' => $admin->id, 'origin' => $admin->id])->assertForbidden();
        $this->actingAs($admin)->post(route('crm.switch'), ['user_id' => $this->coach->id])->assertRedirect();
        $this->post(route('crm.switch'), ['user_id' => $this->gym->owner_id])->assertRedirect();
        $this->get(route('crm.home'))->assertSee($admin->name);
        $this->post(route('crm.switch'), ['user_id' => $admin->id])->assertRedirect()->assertSessionMissing(DemoAccounts::ORIGIN);
        $this->assertAuthenticatedAs($admin);
        $this->post(route('crm.switch'), ['user_id' => $this->coach->id])->assertSessionHas(DemoAccounts::ORIGIN);
        $admin->removeRole(Access::ADMIN);
        $this->post(route('crm.switch'), ['user_id' => $admin->id])->assertForbidden();
        $this->post(route('crm.logout'))->assertSessionMissing(DemoAccounts::ORIGIN);
        $this->assertGuest();
    }

    public function test_normal_login_clears_the_return_to_admin_option(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(Role::findOrCreate(Access::ADMIN));
        $this->actingAs($admin)->post(route('crm.switch'), ['user_id' => $this->coach->id])->assertSessionHas(DemoAccounts::ORIGIN);
        $this->gym->owner->update(['password' => 'test-password']);
        $this->post(route('crm.signin'), ['email' => $this->gym->owner->email, 'password' => 'test-password'])
            ->assertRedirect(route('crm.home'))->assertSessionMissing(DemoAccounts::ORIGIN);
        $this->post(route('crm.switch'), ['user_id' => $admin->id])->assertForbidden();
    }
}
