<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    /**
     * Mendaftarkan akun baru. Role selalu "user" (default database), karena
     * kolom role tidak mass assignable dan tidak divalidasi dari request.
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create($request->safe()->only(['name', 'email', 'password']));

        return (new UserResource($user))->response()->setStatusCode(201);
    }

    /**
     * Memverifikasi kredensial dan menerbitkan token JWT.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $guard = Auth::guard('api');

        if (! $token = $guard->attempt($request->validated())) {
            return response()->json([
                'message' => 'Email atau password salah.',
            ], 401);
        }

        return response()->json([
            'message' => 'Login berhasil.',
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => $guard->factory()->getTTL() * 60,
            'user' => (new UserResource($guard->user()))->resolve($request),
        ]);
    }

    /**
     * Profil pengguna yang sedang terautentikasi.
     */
    public function me(Request $request): UserResource
    {
        return new UserResource($request->user());
    }

    /**
     * Mengakhiri sesi: token yang dipakai masuk ke blacklist JWT, sehingga
     * request berikutnya dengan token tersebut menerima 401.
     */
    public function logout(Request $request): JsonResponse
    {
        Auth::guard('api')->logout();

        return response()->json([
            'message' => 'Logout berhasil. Token tidak dapat digunakan lagi.',
        ]);
    }
}
