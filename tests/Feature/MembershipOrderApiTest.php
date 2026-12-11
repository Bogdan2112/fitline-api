<?php

namespace Tests\Feature;

use App\Models\Gym;
use App\Models\MembershipOrder;
use App\Models\MembershipPlan;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class MembershipOrderApiTest extends TestCase
{
    use RefreshDatabase;

    private function createTestPlan(): MembershipPlan
    {
        $plan = MembershipPlan::factory()->for(Gym::factory()->create(['timezone' => 'Europe/Chisinau']))->create();
        config(['services.test_payments.enabled' => true, 'services.test_payments.gym_id' => $plan->gym_id]);

        return $plan;
    }

    public function test_guests_cannot_create_read_or_simulate_orders(): void
    {
        $this->postJson('/api/v1/gyms/1/membership-plans/1/orders')->assertUnauthorized();
        $this->getJson('/api/v1/membership-orders')->assertUnauthorized();
        $this->getJson('/api/v1/membership-orders/1')->assertUnauthorized();
        $this->postJson('/api/v1/membership-orders/1/simulate', ['outcome' => 'approved'])->assertUnauthorized();
        $this->postJson('/api/v1/membership-orders/1/test-payment', ['test_card' => 'test_approved'])->assertUnauthorized();
        $this->assertDatabaseEmpty('membership_orders');
    }

    public function test_checkout_uses_server_prices_and_does_not_activate_a_membership(): void
    {
        $plan = $this->createTestPlan();
        $user = User::factory()->create();

        $this->actingAs($user)->postJson("/api/v1/gyms/{$plan->gym_id}/membership-plans/{$plan->id}/orders", [
            'price_amount' => 1, 'user_id' => 999, 'status' => 'paid', 'is_test' => false,
        ])->assertCreated()->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.price_amount', $plan->price_amount)
            ->assertJsonPath('data.is_test', true)->assertJsonPath('data.membership_id', null);

        $this->assertDatabaseHas('membership_orders', ['user_id' => $user->id, 'price_amount' => $plan->price_amount, 'status' => 'pending']);
        $this->assertDatabaseEmpty('memberships');
    }

    public function test_approval_activates_one_membership_using_the_order_snapshot_even_when_repeated(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-11 12:00:00', 'UTC'));
        $plan = $this->createTestPlan();
        $user = User::factory()->create();
        $orderId = $this->actingAs($user)->postJson("/api/v1/gyms/{$plan->gym_id}/membership-plans/{$plan->id}/orders")
            ->assertCreated()->json('data.id');
        $plan->update(['price_amount' => 90000, 'name' => 'Preț nou', 'duration_days' => 90, 'allowed_days' => [1]]);

        $membershipId = $this->postJson("/api/v1/membership-orders/{$orderId}/simulate", ['outcome' => 'approved'])
            ->assertOk()->assertJsonPath('data.status', 'paid')->json('data.membership_id');
        $this->postJson("/api/v1/membership-orders/{$orderId}/simulate", ['outcome' => 'approved'])
            ->assertOk()->assertJsonPath('data.membership_id', $membershipId);

        $this->assertDatabaseCount('memberships', 1);
        $this->assertDatabaseHas('memberships', [
            'id' => $membershipId, 'user_id' => $user->id, 'membership_plan_id' => $plan->id,
            'price_amount' => 60000, 'duration_days' => 30, 'is_demo' => true,
            'starts_at' => '2026-12-11 12:00:00', 'ends_at' => '2027-01-10 12:00:00',
        ]);
        $this->getJson("/api/v1/memberships/{$membershipId}")->assertOk()
            ->assertJsonPath('data.status', 'active')->assertJsonPath('data.allowed_days', [1, 2, 3, 4, 5, 6, 7]);
        $this->assertDatabaseHas('membership_orders', ['id' => $orderId, 'status' => 'paid', 'membership_id' => $membershipId]);
    }

    #[DataProvider('unsuccessfulOutcomes')]
    public function test_refusal_and_cancellation_never_activate_a_membership(string $outcome, string $status): void
    {
        $plan = $this->createTestPlan();
        $user = User::factory()->create();
        $order = MembershipOrder::factory()->for($user)->for($plan, 'membershipPlan')->create();

        $this->actingAs($user)->postJson("/api/v1/membership-orders/{$order->id}/simulate", ['outcome' => $outcome])
            ->assertOk()->assertJsonPath('data.status', $status)->assertJsonPath('data.membership_id', null);
        $this->postJson("/api/v1/membership-orders/{$order->id}/simulate", ['outcome' => 'approved'])->assertUnprocessable();

        $this->assertDatabaseEmpty('memberships');
        $this->assertDatabaseHas('membership_orders', ['id' => $order->id, 'status' => $status]);
    }

    /** @return array<string, array{string, string}> */
    public static function unsuccessfulOutcomes(): array
    {
        return ['declined' => ['declined', 'failed'], 'cancelled' => ['cancelled', 'cancelled']];
    }

    public function test_other_users_orders_cannot_be_read_or_simulated_and_are_absent_from_history(): void
    {
        $plan = $this->createTestPlan();
        $order = MembershipOrder::factory()->for($plan, 'membershipPlan')->create();

        $this->actingAs(User::factory()->create())->getJson("/api/v1/membership-orders/{$order->id}")->assertNotFound();
        $this->postJson("/api/v1/membership-orders/{$order->id}/simulate", ['outcome' => 'approved'])->assertNotFound();
        $this->postJson("/api/v1/membership-orders/{$order->id}/test-payment", ['test_card' => 'test_approved'])->assertNotFound();
        $this->getJson('/api/v1/membership-orders')->assertOk()->assertJsonCount(0, 'data');

        $this->assertDatabaseEmpty('memberships');
        $this->assertDatabaseHas('membership_orders', ['id' => $order->id, 'status' => 'pending']);
    }

    public function test_orders_for_other_gyms_or_inactive_plans_are_rejected(): void
    {
        $plan = $this->createTestPlan();
        $otherPlan = MembershipPlan::factory()->create();
        $this->actingAs(User::factory()->create());

        $this->postJson("/api/v1/gyms/{$plan->gym_id}/membership-plans/{$otherPlan->id}/orders")->assertNotFound();
        $this->postJson("/api/v1/gyms/{$otherPlan->gym_id}/membership-plans/{$otherPlan->id}/orders")->assertNotFound();
        $plan->update(['is_active' => false]);
        $this->postJson("/api/v1/gyms/{$plan->gym_id}/membership-plans/{$plan->id}/orders")->assertNotFound();

        $this->assertDatabaseEmpty('membership_orders');
    }

    public function test_simulation_is_unavailable_when_disabled_and_in_production_even_if_enabled(): void
    {
        $plan = $this->createTestPlan();
        $user = User::factory()->create();
        $order = MembershipOrder::factory()->for($user)->for($plan, 'membershipPlan')->create();
        $this->actingAs($user);
        config(['services.test_payments.enabled' => false]);

        $this->postJson("/api/v1/gyms/{$plan->gym_id}/membership-plans/{$plan->id}/orders")->assertNotFound();
        $this->postJson("/api/v1/membership-orders/{$order->id}/simulate", ['outcome' => 'approved'])->assertNotFound();
        config(['services.test_payments.enabled' => true]);
        $this->app->instance('env', 'production');
        $this->postJson("/api/v1/gyms/{$plan->gym_id}/membership-plans/{$plan->id}/orders")->assertNotFound();
        $this->postJson("/api/v1/membership-orders/{$order->id}/simulate", ['outcome' => 'approved'])->assertNotFound();

        $this->assertDatabaseEmpty('memberships');
        $this->assertDatabaseCount('membership_orders', 1);
    }

    public function test_invalid_payment_outcome_returns_422_without_changing_the_order(): void
    {
        $plan = $this->createTestPlan();
        $user = User::factory()->create();
        $order = MembershipOrder::factory()->for($user)->for($plan, 'membershipPlan')->create();

        $this->actingAs($user)->postJson("/api/v1/membership-orders/{$order->id}/simulate", ['outcome' => 'paid'])
            ->assertUnprocessable()->assertJsonValidationErrors('outcome');

        $this->assertDatabaseHas('membership_orders', ['id' => $order->id, 'status' => 'pending']);
        $this->assertDatabaseEmpty('memberships');
    }

    public function test_a_non_test_order_cannot_be_paid_through_the_simulator(): void
    {
        $plan = $this->createTestPlan();
        $user = User::factory()->create();
        $order = MembershipOrder::factory()->for($user)->for($plan, 'membershipPlan')->create(['is_test' => false]);

        $this->actingAs($user)->postJson("/api/v1/membership-orders/{$order->id}/simulate", ['outcome' => 'approved'])->assertNotFound();

        $this->assertDatabaseEmpty('memberships');
        $this->assertDatabaseHas('membership_orders', ['id' => $order->id, 'status' => 'pending']);
    }

    public function test_a_plan_disabled_after_checkout_cannot_activate_a_membership(): void
    {
        $plan = $this->createTestPlan();
        $user = User::factory()->create();
        $order = MembershipOrder::factory()->for($user)->for($plan, 'membershipPlan')->create();
        $plan->update(['is_active' => false]);

        $this->actingAs($user)->postJson("/api/v1/membership-orders/{$order->id}/simulate", ['outcome' => 'approved'])->assertNotFound();

        $this->assertDatabaseEmpty('memberships');
        $this->assertDatabaseHas('membership_orders', ['id' => $order->id, 'status' => 'pending', 'membership_id' => null]);
    }

    #[DataProvider('fictitiousCards')]
    public function test_fictitious_card_payment_is_processed_by_the_backend(string $card, string $status, int $membershipCount): void
    {
        $plan = $this->createTestPlan();
        $user = User::factory()->create();
        $order = MembershipOrder::factory()->for($user)->for($plan, 'membershipPlan')->create();

        $this->actingAs($user)->postJson("/api/v1/membership-orders/{$order->id}/test-payment", ['test_card' => $card])
            ->assertOk()->assertJsonPath('data.status', $status);
        $this->postJson("/api/v1/membership-orders/{$order->id}/test-payment", ['test_card' => $card])
            ->assertOk()->assertJsonPath('data.status', $status);

        $this->assertDatabaseCount('memberships', $membershipCount);
        $this->assertDatabaseHas('membership_orders', ['id' => $order->id, 'status' => $status]);
    }

    /** @return array<string, array{string, string, int}> */
    public static function fictitiousCards(): array
    {
        return ['accepted' => ['test_approved', 'paid', 1], 'declined' => ['test_declined', 'failed', 0]];
    }

    public function test_unknown_cards_and_raw_card_details_are_rejected_without_activating_memberships(): void
    {
        $plan = $this->createTestPlan();
        $user = User::factory()->create();
        $order = MembershipOrder::factory()->for($user)->for($plan, 'membershipPlan')->create();

        $this->actingAs($user)->postJson("/api/v1/membership-orders/{$order->id}/test-payment", ['test_card' => 'anything_else'])
            ->assertUnprocessable()->assertJsonValidationErrors('test_card');
        $this->postJson("/api/v1/membership-orders/{$order->id}/test-payment", [
            'test_card' => 'test_approved', 'card_number' => '4242424242424242', 'cvv' => '123', 'expiry' => '12/30',
        ])->assertUnprocessable()->assertJsonValidationErrors(['card_number', 'cvv', 'expiry']);

        $this->assertDatabaseEmpty('memberships');
        $this->assertDatabaseHas('membership_orders', ['id' => $order->id, 'status' => 'pending']);
    }

    public function test_history_is_paginated_and_pending_orders_can_be_reopened(): void
    {
        $plan = $this->createTestPlan();
        $user = User::factory()->create();
        $orders = MembershipOrder::factory()->count(2)->for($user)->for($plan, 'membershipPlan')->create();

        $this->actingAs($user)->getJson('/api/v1/membership-orders?per_page=1')->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('meta.total', 2)
            ->assertJsonPath('data.0.id', $orders->last()->id);
        $this->getJson("/api/v1/membership-orders/{$orders->first()->id}")->assertOk()->assertJsonPath('data.status', 'pending');

    }
}
