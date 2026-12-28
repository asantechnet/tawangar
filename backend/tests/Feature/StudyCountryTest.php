<?php

namespace Tests\Feature;

use App\Models\MediaItem;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class StudyCountryTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_authenticated_creation_reorder_public_limit_and_media_protection(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('media/country.jpg', 'image');
        $media = MediaItem::query()->create(['path' => 'media/country.jpg', 'original_name' => 'country.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
        $this->postJson('/api/study-countries', $this->payload('AF', $media->id, 1))->assertUnauthorized();
        $this->actingAs(User::factory()->create(), 'web');
        foreach (['AF', 'FR', 'DE', 'TR', 'GB', 'CA'] as $index => $code) {
            $this->postJson('/api/study-countries', $this->payload($code, $media->id, $index + 1))->assertCreated();
        }
        $this->getJson('/api/public/study-countries')->assertOk()->assertJsonCount(5, 'data')->assertJsonPath('data.0.country_code', 'AF')->assertJsonPath('data.0.translations.tr.title', 'tr AF');
        $this->putJson('/api/study-countries/6', $this->payload('CA', $media->id, 1))->assertOk()->assertJsonPath('data.position', 1);
        $this->getJson('/api/public/study-countries')->assertJsonPath('data.0.country_code', 'CA')->assertJsonPath('data.1.country_code', 'AF');
        $this->deleteJson("/api/media/{$media->id}")->assertConflict()->assertJsonPath('usage.0', 'study_country.image');
        $this->deleteJson('/api/study-countries/6')->assertNoContent();
        $this->getJson('/api/study-countries')->assertJsonPath('data.0.country_code', 'AF')->assertJsonPath('data.0.position', 1);
    }

    public function test_validation_rejects_missing_translation_duplicate_and_missing_image(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('media/country.jpg', 'image');
        $media = MediaItem::query()->create(['path' => 'media/country.jpg', 'original_name' => 'country.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
        $this->actingAs(User::factory()->create(), 'web');
        $payload = $this->payload('AF', $media->id, 1);
        $this->postJson('/api/study-countries', $payload)->assertCreated();
        $this->postJson('/api/study-countries', $payload)->assertUnprocessable()->assertJsonValidationErrors('country_code');
        $payload['country_code'] = 'TR';
        $payload['translations']['de']['description'] = '';
        $payload['media_id'] = 999999;
        $this->postJson('/api/study-countries', $payload)->assertUnprocessable()->assertJsonValidationErrors(['translations.de.description', 'media_id']);
    }

    private function payload(string $code, int $media, int $position): array
    {
        $translations = [];
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $lang) $translations[$lang] = ['title' => "$lang $code", 'description' => "$lang description"];
        return ['country_code' => $code, 'media_id' => $media, 'position' => $position, 'translations' => $translations];
    }
}
