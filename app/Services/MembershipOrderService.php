<?php

namespace App\Services;

use App\Models\Membership;
use App\Models\MembershipOrder;
use App\Models\MembershipPlan;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class MembershipOrderService
{
    public static function canSimulate(int $gymId): bool
    {
        return app()->environment(['local', 'testing'])
            && config('services.test_payments.enabled')
            && $gymId === (int) config('services.test_payments.gym_id');
    }

    public function create(User $user, MembershipPlan $plan): MembershipOrder
    {
        abort_unless(self::canSimulate($plan->gym_id), 404);
        abort_unless($plan->is_active && $plan->gym->is_active, 404);

        return MembershipOrder::query()->create([
            'user_id' => $user->id, 'membership_plan_id' => $plan->id,
            'plan_name' => $plan->name, 'price_amount' => $plan->price_amount,
            'currency' => $plan->currency, 'duration_days' => $plan->duration_days,
            'allowed_days' => $plan->allowed_days, 'access_ends_at' => $plan->access_ends_at,
            'status' => 'pending', 'is_test' => true,
        ]);
    }

    public function simulate(User $user, int $orderId, string $outcome): MembershipOrder
    {
        return DB::transaction(function () use ($user, $orderId, $outcome): MembershipOrder {
            $order = MembershipOrder::query()->whereBelongsTo($user)->lockForUpdate()->findOrFail($orderId);
            $plan = $order->membershipPlan()->with('gym')->firstOrFail();
            abort_unless($order->is_test && self::canSimulate($plan->gym_id), 404);

            $status = ['approved' => 'paid', 'declined' => 'failed', 'cancelled' => 'cancelled'][$outcome];
            if ($order->status === $status) {
                return $order;
            }
            if ($order->status !== 'pending') {
                throw ValidationException::withMessages(['order' => 'Comanda este deja finalizată. Creează o comandă nouă pentru a reîncerca.']);
            }

            if ($outcome === 'approved') {
                abort_unless($plan->is_active && $plan->gym->is_active, 404);
                $startsAt = CarbonImmutable::now('UTC');
                $membership = new Membership([
                    'plan_name' => $order->plan_name, 'price_amount' => $order->price_amount,
                    'currency' => $order->currency, 'duration_days' => $order->duration_days,
                    'allowed_days' => $order->allowed_days, 'access_ends_at' => $order->access_ends_at,
                    'starts_at' => $startsAt,
                    'ends_at' => $startsAt->setTimezone($plan->gym->timezone)->addDays($order->duration_days)->utc(),
                    'is_demo' => true,
                ]);
                $membership->user()->associate($user);
                $membership->membershipPlan()->associate($plan);
                $membership->save();
                $order->membership_id = $membership->id;
            }

            $order->status = $status;
            $order->completed_at = CarbonImmutable::now('UTC');
            $order->save();

            return $order;
        }, 3);
    }
}
