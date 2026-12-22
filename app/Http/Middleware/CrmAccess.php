<?php

namespace App\Http\Middleware;

use App\Models\Gym;
use App\Services\Crm\Access;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class CrmAccess
{
    public function handle(Request $request, Closure $next, ?string $permission = null): Response
    {
        if (! $request->user()) {
            return redirect()->route('crm.login');
        }

        $execute = function () use ($request, $next, $permission): Response {
            if ($gym = $request->route('gym')) {
                if (! $request->isMethodSafe()) {
                    $gym = Gym::query()->lockForUpdate()->findOrFail($gym->id);
                    $request->route()->setParameter('gym', $gym);
                }
                $access = Access::forGym($request->user(), $gym);
                $page = $permission ?? $request->route('page');
                abort_if($page && ! in_array($page, $access->permissions, true), 403);
                $request->attributes->set('access', $access);
            }

            $response = $next($request);
            if (! $request->isMethodSafe() && isset($response->exception)) {
                throw $response->exception;
            }

            return $response;
        };

        $response = $request->isMethodSafe() ? $execute() : DB::transaction($execute);
        $response->headers->set('Cache-Control', 'private, no-store');
        $response->headers->set('X-Frame-Options', 'DENY');
        $response->headers->set('X-Content-Type-Options', 'nosniff');

        return $response;
    }
}
