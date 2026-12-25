<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(DemoAccountSeeder::class);

        $users = User::factory(5)->create();
        $media = Media::factory(20)->create();

        // Setiap pengguna memiliki tiga media di koleksinya (pivot media_user).
        $users->each(function (User $user) use ($media): void {
            $user->media()->attach($media->random(3)->pluck('id'));
        });

        $this->command?->info(sprintf(
            'Seeded %d users and %d media. User IDs: %s',
            $users->count(),
            $media->count(),
            $users->pluck('id')->join(', '),
        ));
    }
}
