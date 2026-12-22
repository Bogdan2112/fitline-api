<?php

namespace Tests\Feature;

use App\Models\Gym;
use App\Models\User;
use Carbon\CarbonImmutable;
use Database\Seeders\CrmDemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CrmDemoSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_owner_has_a_populated_dashboard_without_access_to_other_gyms_or_duplicates(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-14 15:30', 'Europe/Chisinau'));
        $other = Gym::factory()->create();
        $this->seed(CrmDemoSeeder::class);
        $this->seed(CrmDemoSeeder::class);
        $owner = User::where('email', CrmDemoSeeder::EMAIL)->sole();
        $gym = $owner->ownedGyms()->sole();

        $this->actingAs($owner)->get(route('crm.gym', [$other, 'stats']))->assertNotFound();
        $this->get(route('crm.gym', [$gym, 'stats', 'days' => 30]))->assertOk()
            ->assertViewHas('inside', 8)->assertViewHas('members', fn (int $count): bool => $count > 30)
            ->assertViewHas('values', fn (array $values): bool => count(array_filter($values)) === 30)
            ->assertViewHas('expiring', fn (int $count): bool => $count > 0);
        $this->get(route('crm.gym', [$gym, 'team']))->assertOk()->assertSee('Elena Cojocaru');
        $this->get(route('crm.gym', [$gym, 'desk']))->assertOk()->assertSee('Shake proteic');
        $this->assertDatabaseCount('memberships', 60);
        $this->assertDatabaseCount('crm_sales', 239);
    }

    public function test_an_existing_account_cannot_be_promoted_by_seeding(): void
    {
        $existing = User::factory()->create(['email' => CrmDemoSeeder::EMAIL]);
        $this->seed(CrmDemoSeeder::class);
        $this->assertCount(0, $existing->roles);
        $this->assertDatabaseEmpty('gyms');
    }
}
