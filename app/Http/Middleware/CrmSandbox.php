<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Services\Crm\Access;
use App\Services\Crm\DemoAccounts;
use App\Services\Crm\DemoWorkspace;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class CrmSandbox
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $state = $request->session()->get(DemoWorkspace::SESSION);
        if (! $state) {
            return $next($request);
        }

        // Verify the original identity on the main connection before binding any gym.
        $source = DemoAccounts::forRequest($request);
        $original = $request->user();
        abort_unless($source && $source->gym->id === $state['gym'] && $original->id === $state['origin']
            && DemoWorkspace::isolated(), 403);

        return DB::usingConnection('crm_demo', function () use ($request, $next, $state, $original): Response {
            $actor = User::findOrFail($state['user']);
            if (! $actor->hasAnyRole([Access::ADMIN, Access::OWNER]) && ! Access::gyms($actor)->exists()) {
                $actor = User::where('email', DemoWorkspace::ADMIN)->firstOrFail();
                $request->session()->put(DemoWorkspace::SESSION.'.user', $actor->id);
                $request->session()->regenerate(true);

                return to_route('crm.home')->with('status', 'Accesul contului demo a fost retras. Ai revenit la administrare.');
            }
            $resolver = $request->getUserResolver();
            $request->attributes->set('demoWorkspace', new DemoWorkspace($actor, $original->name));
            $request->setUserResolver(fn () => $actor);
            try {
                return $next($request);
            } finally {
                $request->setUserResolver($resolver);
            }
        });
    }
}
