<?php

namespace App\Http\Controllers\Crm;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\Crm\Access;
use App\Services\Crm\DemoAccounts;
use App\Services\Crm\DemoWorkspace;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class SessionController extends Controller
{
    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate(['email' => 'required|email|max:255', 'password' => 'required|string|max:255']);
        if (! Auth::attemptWhen($credentials, fn (User $user): bool => $user->hasAnyRole([Access::ADMIN, Access::OWNER]) || Access::gyms($user)->exists())) {
            throw ValidationException::withMessages(['email' => 'Verifică datele de conectare și accesul la CRM.']);
        }
        $request->session()->forget([DemoAccounts::ORIGIN, DemoWorkspace::SESSION]);
        $request->session()->regenerate();

        return to_route('crm.home');
    }

    public function switchAccount(Request $request): RedirectResponse
    {
        if ($workspace = $request->attributes->get('demoWorkspace')) {
            return $workspace->switchAccount($request);
        }
        $demo = DemoAccounts::forRequest($request);
        abort_unless($demo, 403);
        if ($request->input('user_id') === 'admin-demo') {
            return DemoWorkspace::enter($request, $demo);
        }

        $data = $request->validate(['user_id' => 'required|integer|min:1', 'page' => 'nullable|string|max:30']);
        $target = $demo->accounts[$data['user_id']]['user'] ?? null;
        abort_unless($target && ! $target->is($request->user()), 403);

        $access = Access::forGym($target, $demo->gym);
        $pages = array_intersect_key(Access::PAGES, array_flip($access->permissions));
        $page = isset($pages[$data['page'] ?? '']) ? $data['page'] : array_key_first($pages);
        Access::log($request->user(), $demo->gym, 'Schimbare cont demo', ['target' => $target->id]);
        $request->session()->invalidate();
        Auth::login($target);
        $demo->rememberOrigin($request, $target);

        return to_route('crm.gym', [$demo->gym, $page]);
    }

    public function activate(Request $request): RedirectResponse
    {
        $data = $request->validate(['email' => 'required|email', 'token' => 'required|string|max:128', 'password' => 'required|string|min:12|max:72|confirmed']);
        $status = DB::transaction(function () use ($data): string {
            User::where('email', $data['email'])->lockForUpdate()->first();

            return Password::reset($data, function (User $user, string $password): void {
                abort_unless($user->hasRole(Access::ADMIN), 403);
                $user->password = $password;
                $user->save();
            });
        });
        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['email' => 'Cod de activare incorect sau expirat.']);
        }

        return to_route('crm.login')->with('status', 'Parolă salvată. Te poți conecta.');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return to_route('crm.login');
    }
}
