<?php

namespace Tests\Feature;

use App\Models\MediaItem;
use App\Models\Testimonial;
use App\Models\User;
use Database\Seeders\TestimonialSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TestimonialTest extends TestCase
{
    use RefreshDatabase;

    public function test_sample_seeder_adds_five_complete_translations_once_without_images(): void
    {
        $this->seed(TestimonialSeeder::class);
        $this->seed(TestimonialSeeder::class);
        $this->assertDatabaseCount('testimonials', 5);
        foreach (Testimonial::query()->get() as $item) {
            $this->assertNull($item->media_id);
            foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
                $this->assertNotEmpty($item->translations[$locale]['name']);
                $this->assertNotEmpty($item->translations[$locale]['description']);
            }
        }
    }

    public function test_all_five_translations_can_be_saved_without_an_image_and_a_name_is_required(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('media/student.jpg', 'image');
        $media = MediaItem::query()->create(['path' => 'media/student.jpg', 'original_name' => 'student.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
        $this->actingAs(User::factory()->create());
        $translations = [];
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            $translations[$locale] = ['name' => "$locale name", 'description' => "$locale story"];
        }
        $this->postJson('/api/testimonials', ['translations' => $translations])->assertCreated()->assertJsonPath('data.media_id', null);
        $this->postJson('/api/testimonials', ['media_id' => $media->id, 'translations' => ['en' => ['description' => 'Story']]])->assertUnprocessable()->assertJsonValidationErrors('translations');
        $this->postJson('/api/testimonials', ['media_id' => $media->id, 'translations' => $translations])->assertCreated()->assertJsonPath('data.translations.de.description', 'de story')->assertJsonPath('data.translations.ps.name', 'ps name');
    }

    public function test_testimonials_support_partial_translations_and_protect_media(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('media/student.jpg', 'image');
        $media = MediaItem::query()->create(['path' => 'media/student.jpg', 'original_name' => 'student.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
        $this->getJson('/api/testimonials')->assertUnauthorized();
        $this->postJson('/api/testimonials', [])->assertUnauthorized();
        $this->actingAs(User::factory()->create());
        $this->postJson('/api/testimonials', ['media_id' => $media->id, 'translations' => ['en' => ['name' => 'Student']]])->assertUnprocessable()->assertJsonValidationErrors('translations');
        $payload = ['media_id' => $media->id, 'translations' => ['fa' => ['name' => 'Student', 'description' => 'My story']]];
        $id = $this->postJson('/api/testimonials', $payload)->assertCreated()->assertJsonPath('data.translations.fa.name', 'Student')->json('data.id');
        $this->getJson('/api/public/testimonials')->assertOk()->assertJsonPath('data.0.id', $id)->assertJsonMissingPath('data.0.media_id');
        $this->getJson('/api/testimonials?search=Student')->assertOk()->assertJsonCount(1, 'data');
        $this->deleteJson('/api/media/'.$media->id)->assertConflict()->assertJsonFragment(['testimonial.image']);
        $payload['translations']['en'] = ['name' => 'English name', 'description' => 'English story'];
        $this->putJson('/api/testimonials/'.$id, $payload)->assertOk()->assertJsonPath('data.translations.en.description', 'English story');
        $this->deleteJson('/api/testimonials/'.$id)->assertNoContent();
        Storage::disk('public')->assertExists($media->path);
        $this->deleteJson('/api/media/'.$media->id)->assertOk();
    }
}
