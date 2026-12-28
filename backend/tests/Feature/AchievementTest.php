<?php

namespace Tests\Feature;

use App\Models\Achievement;
use App\Models\MediaItem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AchievementTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_pages_return_eight_ordered_achievements_at_a_time(): void
    {
        Storage::fake('public');
        $media = $this->media();
        for ($position = 1; $position <= 9; $position++) {
            Achievement::factory()->create(['media_id' => $media->id, 'position' => $position, 'translations' => ['en' => ['name' => 'Person '.$position]]]);
        }

        $this->getJson('/api/public/achievements?page=1')->assertOk()->assertJsonCount(8, 'data')->assertJsonPath('data.0.translations.en.name', 'Person 1')->assertJsonPath('meta.total', 9)->assertJsonPath('meta.last_page', 2);
        $this->getJson('/api/public/achievements?page=2')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.translations.en.name', 'Person 9')->assertJsonPath('meta.current_page', 2);
        $this->getJson('/api/public/achievements?page=0')->assertUnprocessable()->assertJsonValidationErrors('page');
    }

    public function test_country_code_is_optional_and_round_trips(): void
    {
        Storage::fake('public');
        $media = $this->media();
        $this->actingAs(User::factory()->create());
        $payload = ['media_id' => $media->id, 'position' => 1, 'country_code' => 'TR', 'translations' => ['en' => ['country' => 'Türkiye']]];
        $id = $this->postJson('/api/achievements', $payload)->assertCreated()->assertJsonPath('data.country_code', 'TR')->json('data.id');
        $this->getJson('/api/public/achievements')->assertJsonPath('data.0.country_code', 'TR');
        $this->putJson('/api/achievements/'.$id, [...$payload, 'country_code' => 'invalid'])->assertUnprocessable()->assertJsonValidationErrors('country_code');
        $this->putJson('/api/achievements/'.$id, [...$payload, 'country_code' => null])->assertOk()->assertJsonPath('data.country_code', null);
    }

    public function test_authentication_and_optional_translations(): void
    {
        Storage::fake('public');
        $media = $this->media();
        $this->getJson('/api/achievements')->assertUnauthorized();
        $this->postJson('/api/achievements', [])->assertUnauthorized();
        $this->actingAs(User::factory()->create());
        $this->postJson('/api/achievements', [])->assertUnprocessable()->assertJsonValidationErrors(['media_id', 'position', 'translations']);
        $response = $this->postJson('/api/achievements', ['media_id' => $media->id, 'position' => 1, 'translations' => ['fa' => ['name' => 'نام', 'country' => '']]])->assertCreated()->assertJsonPath('data.translations.fa.name', 'نام');
        $this->getJson('/api/public/achievements')->assertOk()->assertJsonPath('data.0.id', $response->json('data.id'))->assertJsonMissingPath('data.0.media_id');
        $this->deleteJson('/api/media/'.$media->id)->assertConflict()->assertJsonPath('usage.0', 'achievement.image');
        $this->deleteJson('/api/achievements/'.$response->json('data.id'))->assertNoContent();
        Storage::disk('public')->assertExists($media->path);
        $this->deleteJson('/api/media/'.$media->id)->assertOk();
    }

    public function test_ordering_limits_and_image_validation(): void
    {
        Storage::fake('public');
        $media = $this->media();
        $this->actingAs(User::factory()->create());
        $ids = [];
        for ($i = 1; $i <= 7; $i++) {
            $ids[] = $this->postJson('/api/achievements', ['media_id' => $media->id, 'position' => $i, 'translations' => ['en' => ['name' => 'Person '.$i]]])->assertCreated()->json('data.id');
        }
        $this->getJson('/api/public/achievements')->assertJsonCount(6, 'data')->assertJsonPath('data.0.id', $ids[0]);
        $this->getJson('/api/public/achievements?all=1')->assertJsonCount(7, 'data');
        $this->putJson('/api/achievements/'.$ids[6], ['media_id' => $media->id, 'position' => 1, 'translations' => ['ps' => ['country' => 'ترکیه']]])->assertOk();
        $this->getJson('/api/public/achievements')->assertJsonPath('data.0.id', $ids[6])->assertJsonPath('data.1.id', $ids[0]);
        $this->deleteJson('/api/achievements/'.$ids[6])->assertNoContent();
        $this->assertSame(1, Achievement::query()->findOrFail($ids[0])->position);
        Storage::disk('public')->delete($media->path);
        $this->postJson('/api/achievements', ['media_id' => $media->id, 'position' => 1, 'translations' => ['en' => ['name' => 'Test']]])->assertUnprocessable()->assertJsonValidationErrors('media_id');
    }

    private function media(): MediaItem
    {
        Storage::disk('public')->put('media/achievement.jpg', 'image');

        return MediaItem::query()->create(['path' => 'media/achievement.jpg', 'original_name' => 'achievement.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
    }
}
