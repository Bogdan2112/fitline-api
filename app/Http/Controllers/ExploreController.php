<?php

namespace App\Http\Controllers;

use App\Http\Requests\ExploreRequest;
use App\Http\Resources\ExploreGymResource;
use App\Http\Resources\ExploreLocationResource;
use App\Http\Resources\ExplorePlanResource;
use App\Services\ExploreService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ExploreController extends Controller
{
    public function gyms(ExploreRequest $request, ExploreService $service): AnonymousResourceCollection
    {
        return ExploreGymResource::collection($service->gyms($request->validated(), $request->pageSize(), $request->pageNumber()));
    }

    public function plans(ExploreRequest $request, ExploreService $service): AnonymousResourceCollection
    {
        return ExplorePlanResource::collection($service->plans($request->validated(), $request->pageSize(), $request->pageNumber()));
    }

    public function options(ExploreService $service): JsonResponse
    {
        return response()->json(['data' => $service->options()]);
    }

    public function locations(ExploreRequest $request, ExploreService $service, string $mode): AnonymousResourceCollection
    {
        return ExploreLocationResource::collection($service->locations($request->validated(), $mode));
    }
}
