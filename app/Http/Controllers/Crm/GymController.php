<?php

namespace App\Http\Controllers\Crm;

use App\Http\Controllers\Controller;
use App\Models\Gym;
use App\Models\User;
use App\Services\Crm\Access;
use App\Services\Crm\Dashboard;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class GymController extends Controller
{
    public function index(Request $request): View
    {
        $user = $request->user();
        $admin = $user->hasRole(Access::ADMIN);
        $canCreate = $admin || $user->hasRole(Access::OWNER);
        $gyms = Access::gyms($user)->with('owner:id,name')->orderBy('name')->orderBy('id')->paginate(18);
        abort_unless($canCreate || $gyms->total(), 403);
        $owners = $admin ? User::whereHas('roles', fn ($roles) => $roles->where('name', Access::OWNER))
            ->orderBy('name')->get(['id', 'name', 'email']) : collect();

        return view('crm.home', compact('admin', 'gyms', 'owners', 'canCreate'));
    }

    public function show(Request $request, Gym $gym, Dashboard $dashboard, ?string $page = null): View|RedirectResponse
    {
        $access = $request->attributes->get('access');
        $pages = array_intersect_key(Access::PAGES, array_flip($access->permissions));
        if (! $page) {
            return to_route('crm.gym', [$gym, array_key_first($pages)]);
        }

        return view('crm.gym', compact('gym', 'access', 'pages', 'page') + $dashboard->page($gym, $page, $request));
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user->hasAnyRole([Access::ADMIN, Access::OWNER]), 403);
        if ($user->hasRole(Access::ADMIN) && $request->filled('owner_id')) {
            $request->validate(['owner_id' => 'integer']);
            $user = User::findOrFail($request->integer('owner_id'));
            abort_unless($user->hasRole(Access::OWNER), 403);
        }
        $data = $request->validate(['name' => 'required|string|max:120', 'city' => 'required|string|max:100', 'address' => 'required|string|max:255', 'timezone' => 'required|timezone',
            'opens_at' => 'required|date_format:H:i', 'closes_at' => 'required|date_format:H:i|after:opens_at']);
        $gym = $user->ownedGyms()->make(collect($data)->except(['opens_at', 'closes_at'])->all());
        $gym->requires_photo = true;
        $gym->save();
        foreach (range(1, 7) as $day) {
            $gym->openingHours()->create(['day_of_week' => $day, 'opens_at' => $data['opens_at'], 'closes_at' => $data['closes_at']]);
        }
        Access::log($request->user(), $gym, 'Sală creată', ['owner' => $user->id]);

        return to_route('crm.gym', [$gym, 'settings'])->with('status', 'Sala este publicată. Verifică programul săptămânal.');
    }

    public function update(Request $request, Gym $gym): RedirectResponse
    {
        $data = $request->validate(['name' => 'required|string|max:120', 'city' => 'required|string|max:100', 'address' => 'required|string|max:255',
            'phone' => 'nullable|string|max:40', 'description' => 'nullable|string|max:3000', 'area' => 'nullable|string|max:100',
            'latitude' => 'nullable|required_with:longitude|numeric|between:-90,90', 'longitude' => 'nullable|required_with:latitude|numeric|between:-180,180',
            'hours' => 'required|array:1,2,3,4,5,6,7|size:7', 'hours.*.opens_at' => 'nullable|required_with:hours.*.closes_at|date_format:H:i',
            'hours.*.closes_at' => 'nullable|required_with:hours.*.opens_at|date_format:H:i|after:hours.*.opens_at']);
        $gym->fill(collect($data)->except('hours')->all());
        if (in_array($request->attributes->get('access')->role, ['owner', 'admin'], true)) {
            $gym->requires_photo = $request->boolean('requires_photo');
            $gym->is_active = $request->boolean('is_active');
        }
        $gym->save();
        foreach ($data['hours'] as $day => $hours) {
            $gym->openingHours()->updateOrCreate(['day_of_week' => $day], ['opens_at' => $hours['opens_at'] ?? null, 'closes_at' => $hours['closes_at'] ?? null]);
        }
        Access::log($request->user(), $gym, 'Setări actualizate', ['active' => $gym->is_active, 'photo' => (bool) $gym->requires_photo]);

        return back()->with('status', 'Setări salvate.');
    }
}
