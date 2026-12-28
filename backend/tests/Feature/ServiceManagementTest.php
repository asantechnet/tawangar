<?php

namespace Tests\Feature;

use App\Models\MediaItem;
use App\Models\Service;
use App\Models\User;
use Database\Seeders\TawangarServicesSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ServiceManagementTest extends TestCase
{
    use RefreshDatabase;

    private function payload(): array
    {
        $translations = [];
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            $translations[$locale] = ['title' => "$locale service", 'description' => "$locale detailed description"];
        }

        return ['icon' => 'consulting', 'media_id' => null, 'translations' => $translations];
    }

    public function test_five_languages_are_required_and_public_detail_uses_selected_language(): void
    {
        $this->postJson('/api/services', $this->payload())->assertUnauthorized();
        $this->actingAs(User::factory()->create());
        $invalid = $this->payload();
        unset($invalid['translations']['de']);
        $this->postJson('/api/services', $invalid)->assertUnprocessable();
        $created = $this->postJson('/api/services', $this->payload())->assertCreated()->assertJsonPath('data.slug', 'en-service');
        $id = $created->json('data.id');
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            $this->getJson("/api/public/services?locale=$locale")->assertOk()->assertJsonPath('data.0.translation.title', "$locale service");
            $this->getJson("/api/public/services/en-service?locale=$locale")->assertOk()->assertJsonPath('data.translation.description', "$locale detailed description");
        }
        $this->getJson("/api/public/services/$id?locale=en")->assertOk();
        $this->getJson('/api/public/services/999999?locale=en')->assertNotFound();
    }

    public function test_slugs_are_unique_and_stay_stable_when_the_title_changes(): void
    {
        $this->actingAs(User::factory()->create());
        $payload = $this->payload();
        $id = $this->postJson('/api/services', $payload)->assertCreated()->assertJsonPath('data.slug', 'en-service')->json('data.id');
        $this->postJson('/api/services', $payload)->assertCreated()->assertJsonPath('data.slug', 'en-service-2');
        $payload['translations']['en']['title'] = 'Changed title';
        $this->putJson("/api/services/$id", $payload)->assertOk()->assertJsonPath('data.slug', 'en-service');
        $this->getJson('/api/public/services/en-service?locale=en')->assertOk()->assertJsonPath('data.translation.title', 'Changed title');
    }

    public function test_media_reference_is_protected_and_can_be_removed(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('media/service.jpg', 'image');
        $media = MediaItem::query()->create(['path' => 'media/service.jpg', 'original_name' => 'service.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
        $this->actingAs(User::factory()->create());
        $payload = $this->payload();
        $payload['media_id'] = $media->id;
        $id = $this->postJson('/api/services', $payload)->assertCreated()->assertJsonPath('data.media_id', $media->id)->json('data.id');
        $this->getJson("/api/public/services/$id?locale=en")->assertOk()->assertJsonPath('data.image', $media->url());
        $this->deleteJson("/api/media/$media->id")->assertStatus(409);
        $payload['media_id'] = null;
        $this->putJson("/api/services/$id", $payload)->assertOk()->assertJsonPath('data.media_id', null);
        $this->deleteJson("/api/media/$media->id")->assertOk();
    }

    public function test_seed_is_repeatable_and_preserves_edits_and_deletions(): void
    {
        $this->seed(TawangarServicesSeeder::class);
        $this->assertDatabaseCount('services', 6);
        $this->assertDatabaseCount('service_translations', 30);
        $first = Service::query()->orderBy('id')->firstOrFail();
        $first->translations()->where('locale', 'en')->update(['title' => 'Edited']);
        Service::query()->orderBy('id')->skip(1)->firstOrFail()->delete();
        $this->seed(TawangarServicesSeeder::class);
        $this->assertDatabaseCount('services', 5);
        $this->assertDatabaseHas('service_translations', ['service_id' => $first->id, 'locale' => 'en', 'title' => 'Edited']);
    }

    public function test_inactive_legacy_services_are_not_shown_or_editable(): void
    {
        $service = Service::factory()->create(['is_active' => false]);
        $this->actingAs(User::factory()->create());
        $this->getJson('/api/services')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/public/services?locale=en')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("/api/public/services/{$service->id}?locale=en")->assertNotFound();
        $this->getJson("/api/services/{$service->id}")->assertNotFound();
        $this->assertDatabaseHas('services', ['id' => $service->id]);
    }
}
