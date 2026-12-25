<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DemoAccountSeeder extends Seeder
{
    /**
     * Membuat akun demo dengan role yang pasti.
     *
     * Akun creator hanya dapat dibuat lewat seeder (bukan endpoint register),
     * sesuai ketentuan RBAC: role tidak ditentukan dari request register.
     * Kolom role tidak mass assignable, sehingga penugasannya memakai
     * forceFill().
     */
    public function run(): void
    {
        $creator = User::query()->firstOrCreate(
            ['email' => 'creator@flipplay.test'],
            ['name' => 'FlipPlay Creator', 'password' => 'password'],
        );

        $creator->forceFill(['role' => User::ROLE_CREATOR])->save();

        User::query()->firstOrCreate(
            ['email' => 'user@flipplay.test'],
            ['name' => 'FlipPlay User', 'password' => 'password'],
        );

        $this->command?->info('Demo accounts: creator@flipplay.test (creator), user@flipplay.test (user) — password: "password".');
    }
}
