<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public route — dapat diakses tanpa token
|--------------------------------------------------------------------------
|
| Hanya operasi baca (GET) yang publik. Semua operasi yang mengubah data
| wajib melewati autentikasi.
|
*/

Route::post('auth/register', [AuthController::class, 'register']);
Route::post('auth/login', [AuthController::class, 'login']);

Route::get('media', [MediaController::class, 'index']);
Route::get('media/{media}', [MediaController::class, 'show']);

Route::get('users', [UserController::class, 'index']);
Route::get('users/{user}', [UserController::class, 'show']);

/*
|--------------------------------------------------------------------------
| Protected route — wajib header "Authorization: Bearer <token>"
|--------------------------------------------------------------------------
*/

Route::middleware('auth:api')->group(function () {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);

    // Custom action di luar CRUD standar: mengubah relasi many-to-many media_user.
    Route::post('users/{user}/collection/{media}', [UserController::class, 'addToCollection']);
    Route::delete('users/{user}/collection/{media}', [UserController::class, 'removeFromCollection']);
});

/*
|--------------------------------------------------------------------------
| Creator Studio — auth:api + role:creator
|--------------------------------------------------------------------------
|
| "contents" adalah data media FlipPlay (anime, manga, drama, donghua) yang
| dikelola creator, termasuk unggah thumbnail. Role user ditolak (403).
|
*/

Route::prefix('creator')
    ->name('creator.')
    ->middleware(['auth:api', 'role:creator'])
    ->group(function () {
        Route::apiResource('contents', MediaController::class)
            ->parameters(['contents' => 'media']);
    });
