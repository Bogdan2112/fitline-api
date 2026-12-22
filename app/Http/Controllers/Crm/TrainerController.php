<?php

namespace App\Http\Controllers\Crm;

use App\Http\Controllers\Controller;
use App\Models\Gym;
use App\Models\User;
use App\Services\Crm\Access;
use App\Services\Crm\TrainerSchedule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class TrainerController extends Controller
{
    public function __construct(private TrainerSchedule $schedule) {}

    public function members(Request $request, Gym $gym): JsonResponse
    {
        $coach = $this->schedule->own($gym, $request);
        abort_unless($gym->is_active, 403);
        $query = $request->validate(['q' => 'required|string|min:2|max:90'])['q'];
        $term = '%'.str_replace(['%', '_'], '', $query).'%';
        if (mb_strlen(trim($term, '% ')) < 2) {
            return response()->json([]);
        }

        return response()->json(User::query()->where('id', '!=', $coach->user_id)
            ->whereHas('memberships', fn ($m) => $m->whereNull('cancelled_at')->where('ends_at', '>', now('UTC'))
                ->whereHas('membershipPlan', fn ($p) => $p->where('gym_id', $gym->id)))
            ->where(fn ($u) => $u->whereLike('name', $term)->orWhereLike('email', $term))
            ->orderBy('name')->orderBy('id')->limit(15)->get(['id', 'name']));
    }

    public function store(Request $request, Gym $gym): RedirectResponse
    {
        $coach = $this->schedule->own($gym, $request);
        $data = $request->validate(['date' => 'required|date_format:Y-m-d', 'time' => 'required|date_format:H:i',
            'members' => 'required|array|list|min:1|max:20', 'members.*' => 'integer|distinct|min:1',
            'trainer_id' => 'prohibited', 'ends_at' => 'prohibited', 'duration' => 'prohibited']);
        $id = $this->schedule->book($gym, $coach, $data['date'], $data['time'], $data['members']);
        Access::log($request->user(), $gym, 'Antrenament personal programat', ['session' => $id, 'trainer' => $coach->trainer_id]);

        return to_route('crm.gym', [$gym, 'schedule', 'week' => $data['date']])->with('status', 'Antrenamentul a fost programat.');
    }

    public function cancel(Request $request, Gym $gym, int $id): RedirectResponse
    {
        $coach = $this->schedule->own($gym, $request);
        $this->schedule->cancel($gym, $coach, $id);
        Access::log($request->user(), $gym, 'Antrenament personal anulat', ['session' => $id, 'trainer' => $coach->trainer_id]);

        return back()->with('status', 'Programarea a fost anulată.');
    }
}
