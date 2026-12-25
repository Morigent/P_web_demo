<?php

namespace Database\Factories;

use App\Models\Media;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Media>
 */
class MediaFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => fake()->unique()->words(3, true),
            'type' => fake()->randomElement(Media::TYPES),
            'genre' => fake()->randomElement([
                'Action',
                'Adventure',
                'Comedy',
                'Drama',
                'Fantasy',
                'Mystery',
                'Romance',
                'Slice of Life',
                'Thriller',
            ]),
            'synopsis' => fake()->paragraph(),
            'release_year' => fake()->numberBetween(1990, (int) date('Y')),
        ];
    }
}
