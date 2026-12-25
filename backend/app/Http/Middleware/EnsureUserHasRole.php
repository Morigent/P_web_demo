<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Menolak request jika role pengguna tidak termasuk role yang diizinkan.
     *
     * Dipasang setelah auth:api, sehingga $request->user() sudah terautentikasi
     * lewat token JWT. Jika tidak, middleware ini juga menolak dengan 403.
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if ($user === null || ! in_array($user->role, $roles, true)) {
            return response()->json([
                'message' => 'Akses ditolak. Fitur ini hanya dapat diakses oleh role: '.implode(', ', $roles).'.',
            ], 403);
        }

        return $next($request);
    }
}
