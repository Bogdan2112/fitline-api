<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProgressWorkoutResource;
use App\Services\ProgressService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProgressController extends Controller
{
    public function index(Request $request, ProgressService $service): AnonymousResourceCollection
    {
        return ProgressWorkoutResource::collection($service->historyForUser($request->user()));
    }
}
