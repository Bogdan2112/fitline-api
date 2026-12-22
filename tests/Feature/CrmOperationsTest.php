<?php

namespace Tests\Feature;

use App\Models\Gym;
use App\Models\GymOpeningHour;
use App\Models\Membership;
use App\Models\MembershipPlan;
use App\Models\User;
use App\Services\Crm\Access;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CrmOperationsTest extends TestCase
{
    use RefreshDatabase;

    private function openGym(): Gym
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-07 15:00', 'Europe/Chisinau'));
        $gym = Gym::factory()->create(['requires_photo' => true]);
        GymOpeningHour::factory()->for($gym)->create(['day_of_week' => 1, 'opens_at' => '06:00', 'closes_at' => '21:00']);
        $this->actingAs($gym->owner->assignRole(Role::findOrCreate(Access::OWNER)));

        return $gym;
    }

    public function test_plan_sale_is_idempotent_visible_to_member_and_counted_at_catalog_price(): void
    {
        $gym = $this->openGym();
        $buyer = User::factory()->create();
        $this->post(route('crm.catalog', $gym), ['kind' => 'plan', 'name' => 'Fitness Plus', 'price' => '520,45', 'duration_days' => 30,
            'category' => 'full_access', 'allowed_days' => ['1', '2', '3']])->assertSessionHasNoErrors();
        $plan = MembershipPlan::sole();
        $this->assertSame([1, 2, 3], $plan->allowed_days);
        $sale = ['kind' => 'plan', 'email' => $buyer->email, 'payment' => 'card', 'receipt' => Str::uuid()->toString(), 'id' => $plan->id, 'amount' => 1];
        $this->post(route('crm.sell', $gym), $sale)->assertSessionHasNoErrors();
        $this->post(route('crm.sell', $gym), $sale)->assertSessionHasErrors('receipt');
        $membership = Membership::sole();
        $this->assertDatabaseCount('crm_sales', 1);
        $this->assertDatabaseHas('crm_sales', ['membership_id' => $membership->id, 'amount' => 52045, 'gym_id' => $gym->id]);
        $this->get(route('crm.gym', [$gym, 'stats']))->assertOk()->assertSee('520,45')->assertSee('Fitness Plus');
        foreach (['settings', 'audit', 'contracts', 'catalog', 'desk', 'reception'] as $page) {
            $this->get(route('crm.gym', [$gym, $page]))->assertOk();
        }
        $this->actingAs($buyer)->getJson(route('memberships.index'))->assertOk()
            ->assertJsonPath('data.0.plan_name', 'Fitness Plus')->assertJsonPath('data.0.status', 'active')->assertJsonPath('data.0.is_demo', false);
        $this->actingAs($gym->owner)->post(route('crm.cancel', [$gym, $membership]), ['reason' => 'La cerere'])->assertRedirect();
        $this->assertSame('cancelled', $membership->fresh()->statusAt(now()));
    }

    public function test_product_sale_has_no_membership_and_statistics_are_scoped_to_local_day_and_gym(): void
    {
        $gym = $this->openGym();
        $this->post(route('crm.catalog', $gym), ['kind' => 'product', 'name' => 'Apă', 'price' => '10.5'])->assertSessionHasNoErrors();
        $sale = ['kind' => 'product', 'id' => 1, 'payment' => 'cash', 'receipt' => (string) Str::uuid()];
        $this->post(route('crm.sell', $gym), $sale)->assertSessionHasNoErrors();
        $this->assertDatabaseEmpty('memberships');
        $this->assertDatabaseHas('crm_sales', ['amount' => 1050, 'product_id' => 1, 'membership_id' => null]);
        $other = Gym::factory()->for($gym->owner, 'owner')->create();
        $this->post(route('crm.sell', $other), $sale)->assertNotFound();
        $this->get(route('crm.gym', [$other, 'stats']))->assertOk()->assertDontSee('Apă');
        $this->travelTo(CarbonImmutable::parse('2026-12-08 00:01', 'Europe/Chisinau'));
        $this->get(route('crm.gym', [$gym, 'stats', 'days' => 1]))->assertOk()->assertDontSee('Apă');
        $this->get(route('crm.gym', [$gym, 'stats', 'days' => 7]))->assertOk()->assertSee('Apă');
    }

    public function test_first_photo_is_private_scoped_and_shared_check_in_rules_apply_to_mobile_and_desk(): void
    {
        $gym = $this->openGym();
        $member = User::factory()->create();
        $plan = MembershipPlan::factory()->for($gym)->create();
        Membership::factory()->for($member)->forPlan($plan, CarbonImmutable::now()->subDay())->create();
        $entry = route('crm.enter', $gym);
        $this->actingAs($member)->postJson(route('gyms.visit.store', $gym))->assertUnprocessable()->assertJsonValidationErrors('visit');
        $this->actingAs($gym->owner)->post($entry, ['email' => $member->email])->assertSessionHasErrors('photo');
        $this->assertDatabaseEmpty('gym_visits');
        $this->post($entry, ['email' => $member->email, 'photo' => UploadedFile::fake()->createWithContent('fake.jpg', 'not a photo')])->assertSessionHasErrors('photo');
        $this->post($entry, ['email' => $member->email, 'photo' => $this->photo()])->assertSessionHasNoErrors();
        $this->get(route('crm.gym', [$gym, 'reception']))->assertOk()->assertSee($member->email);
        $photo = route('crm.photo', [$gym, $member]);
        $this->get($photo)->assertOk()->assertHeader('Content-Type', 'image/png')->assertHeaderContains('Cache-Control', 'no-store');
        $other = Gym::factory()->for($gym->owner, 'owner')->create();
        $this->get(route('crm.photo', [$other, $member]))->assertNotFound();
        $this->post(route('crm.leave', [$gym, 1]))->assertRedirect();
        $this->actingAs($member)->get($photo)->assertNotFound();
        $this->postJson(route('gyms.visit.store', $gym))->assertOk()->assertJsonPath('data.count', 1);
        $this->assertDatabaseCount('crm_photos', 1);
    }

    public function test_refused_entry_rolls_back_the_new_photo_and_its_audit_record(): void
    {
        $gym = $this->openGym();
        $member = User::factory()->create();
        $plan = MembershipPlan::factory()->for($gym)->weekend()->create();
        Membership::factory()->for($member)->forPlan($plan, CarbonImmutable::now()->subDay())->create();

        $this->post(route('crm.enter', $gym), ['email' => $member->email, 'photo' => $this->photo()])->assertSessionHasErrors('visit');
        $this->assertDatabaseEmpty('crm_photos');
        $this->assertDatabaseEmpty('crm_events');
    }

    private function photo(): UploadedFile
    {
        return UploadedFile::fake()->createWithContent('member.png', base64_decode('iVBORw0KGgoAAAANSUhEUgAAAFAAAABQCAAAAACreq1xAAAAHUlEQVR4nO3BgQAAAADDoPlT3+AEVQEAAAAAAPAMGVAAAbY8GOoAAAAASUVORK5CYII='));
    }
}
