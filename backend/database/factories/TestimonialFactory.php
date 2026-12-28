<?php

namespace Database\Factories;

use App\Models\MediaItem;
use App\Models\Testimonial;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Testimonial>
 */
class TestimonialFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return ['media_id' => fn () => MediaItem::query()->create(['path' => 'media/'.fake()->uuid().'.jpg', 'original_name' => 'testimonial.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100])->id, 'translations' => ['en' => ['name' => fake()->name(), 'description' => fake()->sentence()]]];
    }
}
