<?php

namespace App\Http\Controllers\Crm;

use App\Http\Controllers\Controller;
use App\Models\Gym;
use App\Models\User;
use App\Services\Crm\Access;
use App\Services\Crm\DemoWorkspace;
use App\Services\Crm\TrainerSchedule;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Role;

class TeamController extends Controller
{
    public function owner(Request $request): RedirectResponse
    {
        abort_unless($request->user()->hasRole(Access::ADMIN), 403);
        $user = $this->account($request, ! $request->boolean('revoke'));
        abort_if($request->attributes->has('demoWorkspace') && $user->email === DemoWorkspace::ADMIN, 403);
        $role = Role::findOrCreate(Access::OWNER, 'web');
        if ($request->boolean('revoke')) {
            $user->removeRole($role);
        } else {
            $user->assignRole($role);
        }
        Access::log($request->user(), null, $request->boolean('revoke') ? 'Proprietar suspendat' : 'Proprietar activat', ['user' => $user->id]);

        return back()->with('status', 'Accesul proprietarului a fost actualizat.');
    }

    public function save(Request $request, Gym $gym, TrainerSchedule $schedule): RedirectResponse
    {
        $data = $request->validate(['role' => ['required', Rule::in(array_keys(Access::ROLES))],
            'permissions' => 'required|array|list|min:1', 'permissions.*' => ['string', 'distinct', Rule::in(array_keys(Access::PAGES))]]);
        $access = $request->attributes->get('access');
        abort_unless($access->canDelegate($data['role'], $data['permissions']), 403);

        $user = $this->account($request);
        abort_if($user->id === $gym->owner_id || $user->id === $request->user()->id, 403);
        $key = ['gym_id' => $gym->id, 'user_id' => $user->id];
        $existing = DB::table('crm_staff')->where($key)->first();
        if ($existing) {
            abort_unless($access->canDelegate($existing->role, json_decode($existing->permissions, true)), 403);
        }
        $trainer = $data['role'] === 'trainer';
        if ($trainer && ! in_array('schedule', $data['permissions'], true)) {
            throw ValidationException::withMessages(['permissions' => 'Antrenorul are nevoie de orarul propriu.']);
        }
        $assignment = $trainer ? $schedule->assignment($gym, $user, $request, $existing) : ['trainer_id' => null, 'working_hours' => null];
        if ($existing?->trainer_id && $existing->trainer_id !== $assignment['trainer_id']) {
            $schedule->release($gym, $user->id);
        }
        DB::table('crm_staff')->updateOrInsert($key, $assignment + ['role' => $data['role'], 'permissions' => json_encode($data['permissions'], JSON_THROW_ON_ERROR)]);
        Access::log($request->user(), $gym, 'Drepturi acordate', ['user' => $user->id] + $data);

        return back()->with('status', 'Drepturi actualizate pentru această sală.');
    }

    public function remove(Request $request, Gym $gym, int $id, TrainerSchedule $schedule): RedirectResponse
    {
        $query = DB::table('crm_staff')->where(['gym_id' => $gym->id, 'user_id' => $id]);
        $existing = $query->first();
        abort_if(! $existing, 404);
        abort_unless($id !== $request->user()->id && $request->attributes->get('access')->canDelegate($existing->role, json_decode($existing->permissions, true)), 403);
        if ($existing->trainer_id) {
            $schedule->release($gym, $id);
        }
        $query->delete();
        Access::log($request->user(), $gym, 'Acces revocat', ['user' => $id]);

        return back()->with('status', 'Acces revocat în această sală.');
    }

    private function account(Request $request, bool $create = true): User
    {
        $data = $request->validate(['email' => 'required|email|max:255']);
        if ($request->attributes->has('demoWorkspace')) {
            $data['email'] = mb_strtolower($data['email']);
            if ($create) {
                $details = $request->validate(['demo_name' => 'nullable|string|max:100']);

                return DemoWorkspace::account($data['email'], $details['demo_name'] ?? null);
            }
        }
        $user = User::where('email', $data['email'])->lockForUpdate()->first();
        if (! $user) {
            throw ValidationException::withMessages(['email' => 'Persoana trebuie să aibă un cont Fitline.']);
        }

        return $user;
    }
}
