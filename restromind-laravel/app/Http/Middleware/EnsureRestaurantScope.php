<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRestaurantScope
{
    /**
     * Handle an incoming request to enforce strict multi-tenant data isolation.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return redirect()->route('login');
        }

        if ($user->role === 'CUSTOMER') {
            return redirect()->route('customer.dashboard');
        }

        if (!$user->restaurant_id && !$user->isSuperAdmin()) {
            abort(403, 'Security Violation: User account is not assigned to any active restaurant workspace.');
        }

        return $next($request);
    }
}
