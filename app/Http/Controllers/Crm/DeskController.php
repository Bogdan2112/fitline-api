<?php

namespace App\Http\Controllers\Crm;

use App\Http\Controllers\Controller;
use App\Models\Gym;
use App\Models\Membership;
use App\Services\Crm\Access;
use App\Services\Crm\Checkout;
use App\Services\Crm\DemoWorkspace;
use App\Services\GymVisitService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class DeskController extends Controller
{
    public function sell(Request $request, Gym $gym, Checkout $checkout): RedirectResponse
    {
        $data = $request->validate(['kind' => 'required|in:plan,product', 'id' => 'required|integer|min:1',
            'email' => 'nullable|required_if:kind,plan|email|max:255', 'payment' => 'required|in:cash,card', 'receipt' => 'required|uuid']);
        if ($request->attributes->has('demoWorkspace') && $data['kind'] === 'plan') {
            $data['email'] = mb_strtolower($data['email']);
            DemoWorkspace::account($data['email']);
        }
        $id = $checkout->record($gym, $request->user(), $data);

        return to_route('crm.gym', [$gym, 'desk'])->with('status', "Vânzarea #{$id} a fost înregistrată.");
    }

    public function cancel(Request $request, Gym $gym, int $id, GymVisitService $visits): RedirectResponse
    {
        $request->validate(['reason' => 'required|string|max:300']);
        $membership = Membership::whereHas('membershipPlan', fn ($plan) => $plan->where('gym_id', $gym->id))
            ->whereNull('cancelled_at')->where('ends_at', '>', now('UTC'))->lockForUpdate()->findOrFail($id);
        $membership->update(['cancelled_at' => now('UTC')]);
        if ($membership->starts_at->isPast()) {
            $visits->checkOut($membership->user, $gym);
        }
        Access::log($request->user(), $gym, 'Contract anulat', ['id' => $id, 'reason' => $request->input('reason')]);

        return back()->with('status', 'Contract anulat. Încasarea rămâne în registru.');
    }
}
