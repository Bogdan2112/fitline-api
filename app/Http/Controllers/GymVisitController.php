<?php

namespace App\Http\Controllers;

use App\Models\Gym;
use App\Services\GymVisitService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Attributes\Controllers\Authorize;

class GymVisitController extends Controller
{
    #[Authorize('view', 'gym')]
    public function show(Request $request, Gym $gym, GymVisitService $service): JsonResponse
    {
        return response()->json(['data' => $service->occupancy($request->user(), $gym)]);
    }

    #[Authorize('view', 'gym')]
    public function store(Request $request, Gym $gym, GymVisitService $service): JsonResponse
    {
        $service->checkIn($request->user(), $gym);

        return $this->show($request, $gym, $service);
    }

    #[Authorize('view', 'gym')]
    public function destroy(Request $request, Gym $gym, GymVisitService $service): JsonResponse
    {
        $service->checkOut($request->user(), $gym);

        return $this->show($request, $gym, $service);
    }
}
