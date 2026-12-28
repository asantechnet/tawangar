<?php

namespace Database\Factories;

use App\Models\Achievement;
use App\Models\MediaItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Achievement>
 */
class AchievementFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'media_id' => fn () => MediaItem::query()->create(['path' => 'media/'.fake()->uuid().'.jpg', 'original_name' => 'achievement.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100])->id,
            'position' => 1,
            'translations' => ['en' => ['name' => fake()->name(), 'country' => fake()->country()]],
        ];
    }
}
