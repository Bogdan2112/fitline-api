<?php

namespace App\Http\Controllers;

use App\Http\Requests\PaginationRequest;
use App\Http\Requests\PayTestMembershipOrderRequest;
use App\Http\Requests\SimulateMembershipPaymentRequest;
use App\Http\Resources\MembershipOrderResource;
use App\Models\Gym;
use App\Models\MembershipOrder;
use App\Models\MembershipPlan;
use App\Services\MembershipOrderService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MembershipOrderController extends Controller
{
    public function index(PaginationRequest $request): AnonymousResourceCollection
    {
        return MembershipOrderResource::collection(MembershipOrder::query()->whereBelongsTo($request->user())
            ->with('membershipPlan.gym')->latest('id')->paginate((int) $request->validated('per_page', 15)));
    }

    public function show(Request $request, int $order): MembershipOrderResource
    {
        return new MembershipOrderResource(MembershipOrder::query()->whereBelongsTo($request->user())
            ->with('membershipPlan.gym')->findOrFail($order));
    }

    public function store(Request $request, Gym $gym, MembershipPlan $membershipPlan, MembershipOrderService $service): MembershipOrderResource
    {
        abort_unless($membershipPlan->gym_id === $gym->id, 404);

        return new MembershipOrderResource($service->create($request->user(), $membershipPlan)->load('membershipPlan.gym'));
    }

    public function simulate(SimulateMembershipPaymentRequest $request, int $order, MembershipOrderService $service): MembershipOrderResource
    {
        return new MembershipOrderResource($service->simulate($request->user(), $order, $request->validated('outcome'))->load('membershipPlan.gym'));
    }

    public function payTest(PayTestMembershipOrderRequest $request, int $order, MembershipOrderService $service): MembershipOrderResource
    {
        $outcome = $request->validated('test_card') === 'test_approved' ? 'approved' : 'declined';

        return new MembershipOrderResource($service->simulate($request->user(), $order, $outcome)->load('membershipPlan.gym'));
    }
}
