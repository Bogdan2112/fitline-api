<?php

namespace App\Http\Controllers;

use App\Http\Requests\ListTrainingSessionsRequest;
use App\Http\Requests\PaginationRequest;
use App\Http\Resources\TrainerResource;
use App\Http\Resources\TrainingSessionResource;
use App\Models\Gym;
use App\Models\Trainer;
use App\Services\TrainingSessionService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Routing\Attributes\Controllers\Authorize;

class TrainerController extends Controller
{
    #[Authorize('view', 'gym')]
    public function index(PaginationRequest $request, Gym $gym): AnonymousResourceCollection
    {
        return TrainerResource::collection($gym->trainers()->where('is_active', true)->orderBy('name')->orderBy('id')
            ->paginate($request->pageSize(), ['*'], 'page', $request->pageNumber()));
    }

    #[Authorize('view', 'gym')]
    public function show(Gym $gym, Trainer $trainer): TrainerResource
    {
        abort_unless($trainer->is_active && $trainer->gym_id === $gym->id, 404);

        return new TrainerResource($trainer);
    }

    #[Authorize('view', 'gym')]
    public function trainingSessions(ListTrainingSessionsRequest $request, Gym $gym, Trainer $trainer, TrainingSessionService $service): AnonymousResourceCollection
    {
        return TrainingSessionResource::collection($service->listForDate(
            $gym, $request->selectedDate(), $request->pageSize(), $request->pageNumber(), $request->selectedWeek(), $trainer,
        ));
    }
}
