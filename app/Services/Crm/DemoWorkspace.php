<?php

namespace App\Services\Crm;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class DemoWorkspace
{
    public const ADMIN = 'admin@crm-demo.example';

    public const SESSION = 'crm.workspace';

    public function __construct(public readonly User $actor, public readonly string $returnName) {}

    public static function isolated(): bool
    {
        $path = config('database.connections.crm_demo.database');
        if (! app()->environment('local', 'testing') || DB::getDefaultConnection() === 'crm_demo'
            || config('database.connections.crm_demo.driver') !== 'sqlite') {
            return false;
        }
        if ($path === ':memory:') {
            return app()->environment('testing');
        }

        return $path === database_path('crm-demo.sqlite')
            && (! is_file($path) || realpath($path) !== realpath(DB::connection()->getDatabaseName()));
    }

    public static function enter(Request $request, DemoAccounts $demo): RedirectResponse
    {
        abort_unless(self::isolated(), 403);
        $path = config('database.connections.crm_demo.database');
        if ($path !== ':memory:' && ! is_file($path)) {
            return back()->withErrors(['demo' => 'Pregătește spațiul local cu php artisan crm:prepare-demo.']);
        }
        $admin = User::on('crm_demo')->where('email', self::ADMIN)->firstOrFail();
        Access::log($request->user(), $demo->gym, 'Deschidere Super admin demo', []);
        $request->session()->regenerate(true);
        $request->session()->put(self::SESSION, [
            'gym' => $demo->gym->id, 'origin' => $request->user()->id, 'user' => $admin->id,
        ]);

        return to_route('crm.home');
    }

    public static function account(string $email, ?string $name = null): User
    {
        abort_unless(DB::getDefaultConnection() === 'crm_demo', 403);

        return User::firstOrCreate(['email' => $email], [
            'name' => $name ?: Str::of($email)->before('@')->replace(['.', '_', '-'], ' ')->title()->limit(100, '')->toString(),
            'password' => Str::random(48),
        ]);
    }

    public function currentId(): string
    {
        return $this->actor->email === self::ADMIN ? 'admin-demo' : 'demo-'.$this->actor->id;
    }

    /** @return array<string, array{name: string, label: string}> */
    public function profiles(): array
    {
        $profiles = ['admin-demo' => DemoAccounts::ADMIN_PROFILE];
        $staff = DB::table('crm_staff')->orderBy('gym_id')->get(['user_id', 'role', 'permissions'])->groupBy('user_id');
        $users = User::with('roles')->where('email', '!=', self::ADMIN)
            ->where(fn ($q) => $q->whereIn('id', $staff->keys())
                ->orWhereHas('roles', fn ($roles) => $roles->where('name', Access::OWNER)))
            ->orderBy('name')->get();
        foreach ($users as $user) {
            $roles = $staff->get($user->id, collect())->map(fn ($job) => DemoAccounts::label($job->role,
                json_decode($job->permissions, true, flags: JSON_THROW_ON_ERROR)))->unique();
            if ($user->hasRole(Access::OWNER)) {
                $roles->prepend('Proprietar');
            }
            $profiles['demo-'.$user->id] = ['name' => $user->name, 'label' => $roles->implode(' · ')];
        }

        return $profiles;
    }

    public function switchAccount(Request $request): RedirectResponse
    {
        $key = $request->validate(['user_id' => 'required|string|max:32', 'page' => 'nullable|string|max:30'])['user_id'];
        if ($key === 'exit-demo') {
            Access::log($this->actor, null, 'Ieșire din spațiul demo', []);
            $request->session()->forget(self::SESSION);
            $request->session()->regenerate(true);

            return to_route('crm.home');
        }
        abort_unless(isset($this->profiles()[$key]) && $key !== $this->currentId(), 403);
        $target = $key === 'admin-demo' ? User::where('email', self::ADMIN)->firstOrFail() : User::findOrFail(substr($key, 5));
        Access::log($this->actor, null, 'Schimbare cont demo', ['target' => $target->id]);
        $request->session()->regenerate(true);
        $request->session()->put(self::SESSION.'.user', $target->id);

        if ($target->hasRole(Access::ADMIN)) {
            return to_route('crm.home');
        }
        $gyms = Access::gyms($target)->limit(2)->get();
        if ($gyms->count() !== 1) {
            return to_route('crm.home');
        }
        $gym = $gyms->first();
        $pages = array_intersect_key(Access::PAGES, array_flip(Access::forGym($target, $gym)->permissions));
        $page = $request->string('page')->toString();

        return to_route('crm.gym', [$gym, isset($pages[$page]) ? $page : array_key_first($pages)]);
    }
}
