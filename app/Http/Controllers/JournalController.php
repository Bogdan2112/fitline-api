<?php

namespace App\Http\Controllers;

use App\Http\Requests\JournalRequest;
use App\Http\Resources\JournalWeekResource;
use App\Services\JournalService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class JournalController extends Controller
{
    public function index(JournalRequest $request, JournalService $service): AnonymousResourceCollection
    {
        $current = $service->currentWeek($request->user());

        return JournalWeekResource::collection($service->weeks($request->user(), (int) $request->validated('year', now()->year), (int) $request->validated('per_page', 6), $request->pageNumber()))
            ->additional(['meta' => ['current_week' => $current === null ? null : (new JournalWeekResource($current))->resolve($request)]]);
    }
}
