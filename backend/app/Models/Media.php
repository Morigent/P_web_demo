<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Media extends Model
{
    use HasFactory;

    /**
     * Jenis media yang didukung FlipPlay.
     *
     * @var list<string>
     */
    public const TYPES = ['anime', 'manga', 'drama', 'donghua'];

    /**
     * Nama tabel mengikuti konvensi Laravel (media, bukan medias).
     *
     * @var string
     */
    protected $table = 'media';

    /**
     * Kolom yang boleh diisi melalui mass assignment.
     *
     * @var list<string>
     */
    protected $fillable = [
        'title',
        'type',
        'genre',
        'synopsis',
        'release_year',
        'thumbnail',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'release_year' => 'integer',
        ];
    }

    /**
     * Pengguna yang menyimpan media ini ke koleksinya (many-to-many).
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->withTimestamps();
    }

    /**
     * Scope pencarian media berdasarkan judul.
     */
    public function scopeSearch(Builder $query, string $term = ''): Builder
    {
        return $query->when(
            $term !== '',
            fn (Builder $builder) => $builder->where('title', 'like', "%{$term}%"),
        );
    }

    /**
     * Scope filter media berdasarkan jenis (anime, manga, drama, donghua).
     */
    public function scopeOfType(Builder $query, string $type = ''): Builder
    {
        return $query->when(
            $type !== '',
            fn (Builder $builder) => $builder->where('type', $type),
        );
    }
}
