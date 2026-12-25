<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class UserController extends Controller
{
    /**
     * Menampilkan daftar pengguna FlipPlay.
     */
    public function index(): AnonymousResourceCollection
    {
        return UserResource::collection(User::query()->latest('id')->get());
    }

    /**
     * Menampilkan satu pengguna beserta koleksi media miliknya.
     */
    public function show(User $user): UserResource
    {
        return new UserResource($user->load('media'));
    }

    /**
     * Custom action: menambahkan media ke koleksi pengguna (attach pivot).
     */
    public function addToCollection(User $user, Media $media): JsonResponse|UserResource
    {
        if ($user->media()->whereKey($media->getKey())->exists()) {
            return $this->error('Media sudah ada di koleksi pengguna ini.', 409);
        }

        try {
            $user->media()->attach($media->getKey());
        } catch (UniqueConstraintViolationException) {
            // Request lain menyimpan pasangan yang sama lebih dulu (race condition).
            return $this->error('Media sudah ada di koleksi pengguna ini.', 409);
        }

        return new UserResource($user->load('media'));
    }

    /**
     * Custom action: menghapus media dari koleksi pengguna (detach pivot).
     */
    public function removeFromCollection(User $user, Media $media): JsonResponse|UserResource
    {
        $detached = $user->media()->detach($media->getKey());

        if ($detached === 0) {
            return $this->error('Media tidak ditemukan di koleksi pengguna ini.', 404);
        }

        return new UserResource($user->load('media'));
    }

    /**
     * Response error sederhana dengan format JSON yang konsisten.
     */
    private function error(string $message, int $status): JsonResponse
    {
        return response()->json(['message' => $message], $status);
    }
}
