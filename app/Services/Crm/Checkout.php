<?php

namespace App\Services\Crm;

use App\Models\Gym;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class Checkout
{
    /** @param array{kind:string,id:int,email?:?string,payment:string,receipt:string} $data */
    public function record(Gym $gym, User $cashier, array $data): int
    {
        abort_unless($gym->is_active, 403);
        $key = ['gym_id' => $gym->id, 'receipt' => $data['receipt']];
        if (DB::table('crm_sales')->where($key)->exists()) {
            throw ValidationException::withMessages(['receipt' => 'Această vânzare este deja înregistrată.']);
        }

        $now = CarbonImmutable::now('UTC');
        $membershipId = $productId = null;
        if ($data['kind'] === 'plan') {
            $item = $gym->membershipPlans()->active()->where('currency', 'MDL')->lockForUpdate()->findOrFail($data['id']);
            $buyer = User::where('email', $data['email'])->lockForUpdate()->first();
            if (! $buyer) {
                throw ValidationException::withMessages(['email' => 'Clientul are nevoie de un cont Fitline.']);
            }
            $lastEnd = $buyer->memberships()->where('membership_plan_id', $item->id)->whereNull('cancelled_at')->where('is_demo', false)
                ->where('ends_at', '>', $now)->max('ends_at');
            $start = $lastEnd ? CarbonImmutable::parse($lastEnd, 'UTC') : $now;
            $membership = $buyer->memberships()->make([
                'plan_name' => $item->name, 'starts_at' => $start, 'ends_at' => $start->setTimezone($gym->timezone)->addDays($item->duration_days)->utc(),
                'is_demo' => false,
            ] + $item->only(['price_amount', 'currency', 'duration_days', 'allowed_days', 'access_ends_at']));
            $membership->membershipPlan()->associate($item);
            $membership->save();
            $membershipId = $membership->id;
        } else {
            $item = DB::table('crm_products')->where(['gym_id' => $gym->id, 'is_active' => true])->lockForUpdate()->find($data['id']);
            abort_unless($item, 404);
            $productId = $item->id;
        }

        $id = DB::table('crm_sales')->insertGetId($key + [
            'cashier_id' => $cashier->id, 'membership_id' => $membershipId, 'product_id' => $productId,
            'item' => $item->name, 'amount' => $item->price_amount, 'payment' => $data['payment'], 'sold_at' => $now,
        ]);
        Access::log($cashier, $gym, 'Vânzare', ['id' => $id, 'amount' => $item->price_amount]);

        return $id;
    }
}
