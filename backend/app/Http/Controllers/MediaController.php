<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    /**
     * Disk tempat thumbnail disimpan. Disk "public" dapat dibuka lewat URL
     * /storage/... setelah menjalankan php artisan storage:link.
     */
    private const THUMBNAIL_DISK = 'public';

    /**
     * Menampilkan daftar media (pagination, pencarian judul, filter jenis).
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $media = Media::query()
            ->search($request->string('search')->trim()->toString())
            ->ofType($request->string('type')->trim()->toString())
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return MediaResource::collection($media);
    }

    /**
     * Menampilkan satu media beserta pengguna yang menyimpannya di koleksi.
     */
    public function show(Media $media): MediaResource
    {
        return new MediaResource($media->load('users'));
    }

    /**
     * Menyimpan media baru. Konten Creator Studio boleh menyertakan thumbnail
     * (multipart/form-data, field "thumbnail").
     */
    public function store(StoreMediaRequest $request): JsonResponse
    {
        $data = $request->safe()->except('thumbnail');

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail'] = $request->file('thumbnail')->store('thumbnails', self::THUMBNAIL_DISK);
        }

        $media = Media::create($data);

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    /**
     * Memperbarui media. PATCH boleh mengirim sebagian field; thumbnail baru
     * menggantikan file lama dan file lama dihapus dari disk.
     */
    public function update(UpdateMediaRequest $request, Media $media): MediaResource
    {
        $data = $request->safe()->except('thumbnail');
        $oldThumbnail = $media->thumbnail;

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail'] = $request->file('thumbnail')->store('thumbnails', self::THUMBNAIL_DISK);
        }

        $media->update($data);

        if (isset($data['thumbnail']) && $oldThumbnail !== null) {
            Storage::disk(self::THUMBNAIL_DISK)->delete($oldThumbnail);
        }

        return new MediaResource($media);
    }

    /**
     * Menghapus media beserta baris pivot koleksinya dan file thumbnail-nya.
     */
    public function destroy(Media $media): Response
    {
        if ($media->thumbnail !== null) {
            Storage::disk(self::THUMBNAIL_DISK)->delete($media->thumbnail);
        }

        $media->delete();

        return response()->noContent();
    }
}
