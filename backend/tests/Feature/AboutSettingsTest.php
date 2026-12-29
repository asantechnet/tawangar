<?php

namespace Tests\Feature;

use App\Models\AboutSetting;
use App\Models\MediaItem;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AboutSettingsTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_introduction_and_counters_support_five_languages_and_preserve_legacy_updates(): void
    {
        Storage::fake('public');
        $media = MediaItem::query()->create(['path' => 'media/intro.jpg', 'original_name' => 'intro.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
        $payload = $this->payload();
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            $payload['translations'][$locale]['intro'] = ['title' => "$locale introduction", 'paragraph' => "$locale description"];
        }
        $payload['intro_media_id'] = $media->id;
        $payload['counters'] = ['students_in_process' => 0, 'visas_approved' => 45, 'admissions' => null, 'partner_universities' => 12];
        $this->actingAs(User::factory()->create(), 'web')->putJson('/api/about-settings', $payload)->assertOk()->assertJsonPath('data.translations.tr.intro.title', 'tr introduction')->assertJsonPath('data.counters.visas_approved', 45)->assertJsonPath('data.media_ids.intro', $media->id);
        $this->getJson('/api/about-settings')->assertOk()->assertJsonPath('data.translations.de.intro.paragraph', 'de description')->assertJsonPath('data.counters.students_in_process', 0);
        $this->deleteJson('/api/media/'.$media->id)->assertConflict()->assertJsonFragment(['about.intro']);
        $invalid = $payload;
        $invalid['counters']['admissions'] = -1;
        $invalid['translations']['ps']['intro']['title'] = str_repeat('x', 81);
        $this->putJson('/api/about-settings', $invalid)->assertUnprocessable()->assertJsonValidationErrors(['counters.admissions', 'translations.ps.intro.title']);
        $this->putJson('/api/about-settings', $this->payload())->assertOk()->assertJsonPath('data.translations.tr.intro.title', 'tr introduction')->assertJsonPath('data.counters.visas_approved', 45)->assertJsonPath('data.media_ids.intro', $media->id);
    }

    public function test_public_read_does_not_initialize_or_overwrite_content(): void
    {
        $this->getJson('/api/about-settings')->assertOk()->assertJsonPath('data.translations', null);
        $this->getJson('/api/about-settings')->assertOk();
        $this->assertDatabaseCount('about_settings', 0);
    }

    public function test_update_requires_authentication(): void
    {
        $this->putJson('/api/about-settings', $this->payload())->assertUnauthorized();
    }

    public function test_all_sections_and_languages_are_saved_and_media_is_protected(): void
    {
        Storage::fake('public');
        $media = MediaItem::query()->create(['path' => 'media/about.jpg', 'original_name' => 'about.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
        $payload = $this->payload();
        foreach (['home', 'overview', 'approach'] as $section) {
            $payload["{$section}_media_id"] = $media->id;
        }
        $this->actingAs(User::factory()->create(), 'web')
            ->putJson('/api/about-settings', $payload)->assertOk()
            ->assertJsonPath('data.translations.de.approach.title', 'de approach');
        $this->getJson('/api/about-settings')->assertJsonPath('data.translations.fa.home.subtitle', 'fa subtitle');
        $this->getJson('/api/about-settings')->assertJsonPath('data.translations.ps.approach.paragraph', 'ps paragraph 1 ps paragraph 2');
        $this->deleteJson("/api/media/{$media->id}")->assertStatus(409)->assertJsonPath('code', 'MEDIA_IN_USE');
        $this->putJson('/api/about-settings', $this->payload())->assertOk();
        $this->assertDatabaseCount('media_items', 1);
        $this->assertDatabaseCount('about_settings', 1);
        $this->assertSame('en home', AboutSetting::query()->sole()->translations['en']['home']['title']);
        $this->deleteJson("/api/media/{$media->id}")->assertOk();
    }

    public function test_invalid_subtitle_and_media_are_rejected_without_changing_saved_content(): void
    {
        $this->actingAs(User::factory()->create(), 'web')->putJson('/api/about-settings', $this->payload())->assertOk();
        $invalid = $this->payload();
        $invalid['translations']['en']['home']['subtitle'] = '';
        $invalid['home_media_id'] = 99999;
        $this->putJson('/api/about-settings', $invalid)->assertUnprocessable()
            ->assertJsonValidationErrors(['translations.en.home.subtitle', 'home_media_id']);
        $this->assertSame('en subtitle', AboutSetting::query()->sole()->translations['en']['home']['subtitle']);
    }

    public function test_sections_with_legacy_fields_save_only_supported_content(): void
    {
        $payload = $this->payload();
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            foreach (['home', 'overview', 'approach'] as $section) {
                $payload['translations'][$locale][$section]['paragraphs'] = ['legacy first', 'legacy second'];
            }
        }

        $this->actingAs(User::factory()->create(), 'web')
            ->putJson('/api/about-settings', $payload)->assertOk()
            ->assertJsonPath('data.translations.en.home.paragraph', 'en paragraph 1 en paragraph 2');

        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            foreach (['home', 'overview', 'approach'] as $section) {
                $this->assertArrayNotHasKey('paragraphs', AboutSetting::query()->sole()->translations[$locale][$section]);
            }
        }
    }

    public function test_migration_preserves_existing_paragraphs_and_can_be_repeated(): void
    {
        $translations = $this->payload()['translations'];
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            foreach (['home', 'overview', 'approach'] as $section) {
                unset($translations[$locale][$section]['paragraph']);
                $translations[$locale][$section]['paragraphs'] = ["$locale first", "$locale second"];
            }
        }
        $setting = AboutSetting::query()->create(['site_key' => 'site', 'translations' => $translations]);
        $migration = require database_path('migrations/2026_12_05_130000_merge_about_paragraphs.php');
        $migration->up();
        $migration->up();
        $saved = $setting->fresh()->translations;
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            foreach (['home', 'overview', 'approach'] as $section) {
                $this->assertSame("$locale first $locale second", $saved[$locale][$section]['paragraph']);
                $this->assertArrayNotHasKey('paragraphs', $saved[$locale][$section]);
            }
        }
    }

    public function test_character_limits_preserve_existing_long_content_until_reviewed(): void
    {
        $payload = $this->payload();
        $payload['translations']['fa']['home']['title'] = str_repeat('ب', 79).'😀';
        $payload['translations']['ps']['home']['subtitle'] = str_repeat('ب', 80);
        $this->actingAs(User::factory()->create(), 'web')->putJson('/api/about-settings', $payload)->assertOk();
        $invalid = $payload;
        $invalid['translations']['fa']['home']['title'] .= '😀';
        $invalid['translations']['ps']['home']['subtitle'] .= 'پ';
        $this->putJson('/api/about-settings', $invalid)->assertUnprocessable()->assertJsonValidationErrors(['translations.fa.home.title', 'translations.ps.home.subtitle']);
        $this->assertSame($payload['translations'], AboutSetting::query()->sole()->translations);
        $legacy = str_repeat('ب', 81);
        $saved = AboutSetting::query()->sole();
        $translations = $saved->translations;
        $translations['fa']['home']['title'] = $legacy;
        $saved->update(['translations' => $translations]);
        $this->getJson('/api/about-settings')->assertJsonPath('data.translations.fa.home.title', $legacy);
        $payload['translations'] = $translations;
        $this->putJson('/api/about-settings', $payload)->assertUnprocessable();
        $this->assertSame($legacy, $saved->fresh()->translations['fa']['home']['title']);
        $payload['translations']['fa']['home']['title'] = 'ویرایش';
        $this->putJson('/api/about-settings', $payload)->assertOk();
    }

    public function test_about_paragraph_limits(): void
    {
        $this->actingAs(User::factory()->create(), 'web');
        foreach (['home' => 1000, 'overview' => 500, 'approach' => 500] as $section => $limit) {
            $payload = $this->payload();
            $payload['translations']['ps'][$section]['paragraph'] = str_repeat('ب', $limit);
            $this->putJson('/api/about-settings', $payload)->assertOk();
            $payload['translations']['ps'][$section]['paragraph'] .= 'ب';
            $this->putJson('/api/about-settings', $payload)->assertUnprocessable()->assertJsonValidationErrors("translations.ps.$section.paragraph");
        }
    }

    private function payload(): array
    {
        $translations = [];
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            foreach (['home', 'overview', 'approach'] as $section) {
                $translations[$locale][$section] = ['title' => "$locale $section", 'paragraph' => "$locale paragraph 1 $locale paragraph 2"];
            }
            $translations[$locale]['home']['subtitle'] = "$locale subtitle";
        }

        return ['translations' => $translations, 'home_media_id' => null, 'overview_media_id' => null, 'approach_media_id' => null];
    }
}
