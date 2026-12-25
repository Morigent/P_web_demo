<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Role yang dikenal sistem.
     *
     * @var string
     */
    public const ROLE_USER = 'user';

    /**
     * @var string
     */
    public const ROLE_CREATOR = 'creator';

    /**
     * The attributes that are mass assignable.
     *
     * Catatan: kolom role sengaja TIDAK ada di sini. Role hanya boleh diubah
     * lewat seeder (forceFill), sehingga request register tidak bisa
     * menaikkan hak akses akunnya sendiri. Nilai default dari database "user".
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    /**
     * Nilai awal atribut model, sejalan dengan default kolom di database.
     * Tanpa ini, instance baru hasil register belum membawa nilai role
     * sampai di-refresh dari database.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'role' => self::ROLE_USER,
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Koleksi media milik pengguna (many-to-many).
     */
    public function media(): BelongsToMany
    {
        return $this->belongsToMany(Media::class)->withTimestamps();
    }

    /**
     * Apakah pengguna memiliki role creator (Creator Studio).
     */
    public function isCreator(): bool
    {
        return $this->role === self::ROLE_CREATOR;
    }

    /**
     * Identifier yang disimpan di klaim "sub" JWT.
     */
    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    /**
     * Klaim tambahan pada token. Role sengaja tidak dimasukkan: role selalu
     * dibaca dari database oleh middleware, sehingga perubahan role langsung
     * berlaku tanpa menunggu token kedaluwarsa.
     *
     * @return array<string, mixed>
     */
    public function getJWTCustomClaims(): array
    {
        return [];
    }
}
