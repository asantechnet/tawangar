<?php

namespace Tests\Feature;

use App\Models\MediaItem;
use App\Models\StudyCountry;
use App\Models\User;
use Database\Seeders\StudyCountriesSeeder;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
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

    public function test_seed_is_idempotent_and_countries_can_be_edited_without_images(): void
    {
        $this->seed(StudyCountriesSeeder::class);
        $this->seed(StudyCountriesSeeder::class);
        $this->assertDatabaseCount('study_countries', 6);
        $this->getJson('/api/public/study-countries')->assertOk()->assertJsonCount(5, 'data')->assertJsonPath('data.0.image', null);
        $this->getJson('/api/public/study-countries?all=1')->assertOk()->assertJsonCount(6, 'data');
        $this->getJson('/api/public/study-countries/my')->assertOk()->assertJsonPath('data.reading_minutes', 5)->assertJsonPath('data.translations.fa.body.type', 'doc');
        $this->getJson('/api/public/study-countries/xx')->assertNotFound();
        $this->actingAs(User::factory()->create(), 'web');
        $country = StudyCountry::query()->where('country_code', 'MY')->firstOrFail();
        $this->putJson('/api/study-countries/'.$country->id, ['country_code' => 'MY', 'media_id' => null, 'position' => 1, 'translations' => $country->translations])->assertOk()->assertJsonPath('data.media_id', null);
        $this->postJson('/api/study-countries', $this->payload('AF', 0, 7))->assertUnprocessable()->assertJsonValidationErrors('media_id');
    }

    public function test_rich_text_and_reading_time_are_saved_and_unsafe_documents_rejected(): void
    {
        $this->seed(StudyCountriesSeeder::class);
        $this->actingAs(User::factory()->create(), 'web');
        $country = StudyCountry::query()->where('country_code', 'MY')->firstOrFail();
        $payload = ['country_code' => 'MY', 'media_id' => null, 'position' => 1, 'reading_minutes' => 10, 'translations' => $country->translations];
        $payload['translations']['en']['short_description'] = 'A short introduction.';
        $payload['translations']['en']['body'] = ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Details']]]]];
        $this->putJson('/api/study-countries/'.$country->id, $payload)->assertOk()->assertJsonPath('data.reading_minutes', 10)->assertJsonPath('data.translations.en.short_description', 'A short introduction.')->assertJsonPath('data.translations.en.body.content.0.content.0.text', 'Details');
        $payload['translations']['en']['body'] = ['type' => 'doc', 'content' => [['type' => 'image', 'attrs' => ['src' => 'javascript:alert(1)']]]];
        $this->putJson('/api/study-countries/'.$country->id, $payload)->assertUnprocessable()->assertJsonValidationErrors('translations.en.body');
    }

    public function test_full_description_has_no_character_limit(): void
    {
        $this->seed(StudyCountriesSeeder::class);
        $this->actingAs(User::factory()->create(), 'web');
        $country = StudyCountry::query()->where('country_code', 'MY')->firstOrFail();
        $payload = ['country_code' => 'MY', 'media_id' => null, 'position' => 1, 'translations' => $country->translations];
        $payload['translations']['en']['description'] = str_repeat('a', 10001);

        $this->putJson('/api/study-countries/'.$country->id, $payload)->assertOk();
    }

    public function test_country_details_are_cached_and_weather_key_is_not_exposed(): void
    {
        $this->seed(StudyCountriesSeeder::class);
        Cache::flush();
        config(['services.weather.key' => 'test-private-key']);
        Http::fake(function (Request $request) {
            $url = $request->url();
            if (str_contains($url, 'indicator/SP.POP.TOTL')) {
                return Http::response([[], [['value' => 100000, 'date' => '2024']]]);
            }
            if (str_contains($url, 'api.worldbank.org')) {
                return Http::response([[], [['iso2Code' => 'TR', 'capitalCity' => 'Ankara', 'latitude' => '39.93', 'longitude' => '32.86']]]);
            }
            if (str_contains($url, 'raw.githubusercontent.com')) {
                return Http::response("ISO3166-1-Alpha-2,ISO4217-currency_alphabetic_code,Region Name,wikidata_id\nTR,TRY,Asia,https://www.wikidata.org/wiki/Q43\n");
            }
            if (str_contains($url, 'wikidata.org') && $request['ids'] === 'Q43') {
                return Http::response(['entities' => ['Q43' => ['claims' => ['P36' => [['mainsnak' => ['datavalue' => ['value' => ['id' => 'Q3640']]]]]]]]]);
            }
            if (str_contains($url, 'wikidata.org')) {
                return Http::response(['entities' => ['Q3640' => ['labels' => ['en' => ['value' => 'Ankara'], 'fa' => ['value' => 'آنکارا']]]]]);
            }
            if (str_contains($url, 'weatherapi.com')) {
                return Http::response(['current' => ['temp_c' => -1.2]]);
            }

            return Http::response([], 500);
        });
        $this->getJson('/api/public/study-countries/tr/details')->assertOk()->assertJsonPath('data.capital.fa', 'آنکارا')->assertJsonPath('data.population.value', 100000)->assertJsonPath('data.region', 'Asia')->assertJsonPath('data.currencies.0', 'TRY')->assertJsonPath('data.temperature_c', -1.2)->assertDontSee('test-private-key');
        $this->getJson('/api/public/study-countries/tr/details')->assertOk();
        Http::assertSentCount(6);
        Http::assertSent(fn (Request $request) => str_contains($request->url(), 'weatherapi.com') && $request['q'] === '39.93,32.86');
        $this->getJson('/api/public/study-countries/zz/details')->assertNotFound();
    }

    public function test_provider_failures_are_hidden_and_counters_are_optional_validated_and_persisted(): void
    {
        $this->seed(StudyCountriesSeeder::class);
        Cache::flush();
        Http::fake(['*' => Http::response([], 503)]);
        $this->getJson('/api/public/study-countries/tr/details')->assertOk()->assertJsonPath('data.population', null)->assertJsonPath('data.temperature_c', null);
        $this->getJson('/api/public/study-countries/tr/details')->assertOk();
        Http::assertSentCount(3);
        $this->actingAs(User::factory()->create(), 'web');
        $country = StudyCountry::query()->where('country_code', 'TR')->firstOrFail();
        $payload = ['country_code' => 'TR', 'position' => 1, 'translations' => $country->translations, 'students_in_process' => 400, 'visas_approved' => 1200, 'admissions' => null, 'partner_universities' => 25];
        $this->putJson('/api/study-countries/'.$country->id, $payload)->assertOk()->assertJsonPath('data.students_in_process', 400)->assertJsonPath('data.admissions', null);
        $this->getJson('/api/public/study-countries/tr')->assertJsonPath('data.visas_approved', 1200)->assertJsonPath('data.partner_universities', 25);
        $payload['students_in_process'] = -1;
        $this->putJson('/api/study-countries/'.$country->id, $payload)->assertUnprocessable()->assertJsonValidationErrors('students_in_process');
    }

    public function test_title_slugs_are_generated_unique_and_legacy_codes_still_work(): void
    {
        $this->seed(StudyCountriesSeeder::class);
        $country = StudyCountry::query()->where('country_code', 'TR')->firstOrFail();
        $slug = $country->slug;
        $this->assertNotEmpty($slug);
        $this->getJson('/api/public/study-countries/'.$slug)->assertOk()->assertJsonPath('data.country_code', 'TR');
        $this->getJson('/api/public/study-countries/tr')->assertOk()->assertJsonPath('data.slug', $slug);
        Http::fake(['*' => Http::response([], 503)]);
        Cache::flush();
        $this->getJson('/api/public/study-countries/'.$slug.'/details')->assertOk();
        $this->actingAs(User::factory()->create(), 'web');
        $payload = ['country_code' => 'TR', 'position' => 1, 'translations' => $country->translations];
        $payload['translations']['en']['title'] = 'New Destination Name';
        $this->putJson('/api/study-countries/'.$country->id, $payload)->assertOk()->assertJsonPath('data.slug', 'new-destination-name');
        $this->getJson('/api/public/study-countries/new-destination-name')->assertOk()->assertJsonPath('data.country_code', 'TR');
        $this->getJson('/api/public/study-countries/tr')->assertOk()->assertJsonPath('data.slug', 'new-destination-name');
        $other = StudyCountry::query()->where('country_code', 'CN')->firstOrFail();
        $payload['country_code'] = 'CN';
        $payload['translations'] = $other->translations;
        $payload['translations']['en']['title'] = 'New Destination Name';
        $this->putJson('/api/study-countries/'.$other->id, $payload)->assertOk()->assertJsonPath('data.slug', 'new-destination-name-cn');
    }

    private function payload(string $code, int $media, int $position): array
    {
        $translations = [];
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $lang) {
            $translations[$lang] = ['title' => "$lang $code", 'description' => "$lang description"];
        }

        return ['country_code' => $code, 'media_id' => $media, 'position' => $position, 'translations' => $translations];
    }
}
