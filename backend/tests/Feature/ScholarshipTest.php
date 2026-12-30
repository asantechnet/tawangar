<?php

namespace Tests\Feature;

use App\Models\Scholarship;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ScholarshipTest extends TestCase
{
    use RefreshDatabase;

    public function test_management_visibility_filters_and_translations(): void
    {
        $payload = ['status' => 'published', 'country' => 'TR', 'degree' => 'master', 'funding' => 'full', 'deadline' => now('Asia/Kabul')->addDay()->toDateString(), 'translations' => ['en' => ['title' => 'Test award', 'overview' => ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Details']]]]]], 'tr' => ['title' => 'Deneme bursu']]];
        $this->postJson('/api/scholarships', $payload)->assertUnauthorized();
        $this->actingAs(User::factory()->create());
        $item = $this->postJson('/api/scholarships', $payload)->assertCreated()->assertJsonPath('data.translations.tr.title', 'Deneme bursu')->json('data');
        $this->getJson('/api/public/scholarships?country=TR&degree=master&funding=full&deadline=three_days')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/public/scholarships?country=DE')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/public/scholarships?search=Deneme')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/public/scholarships/'.$item['slug'])->assertOk();
        $payload['status'] = 'draft';
        $this->putJson('/api/scholarships/'.$item['id'], $payload)->assertOk();
        $this->getJson('/api/scholarships?status=draft')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/scholarships?status=published')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/public/scholarships/'.$item['slug'])->assertNotFound();
        $this->deleteJson('/api/scholarships/'.$item['id'])->assertNoContent();
    }

    public function test_study_field_and_text_limits_are_enforced(): void
    {
        $this->actingAs(User::factory()->create());
        $payload = ['status' => 'draft', 'translations' => ['en' => ['title' => 'Award', 'field' => 'Engineering', 'summary' => 'Example']]];
        $item = $this->postJson('/api/scholarships', $payload)->assertCreated()->assertJsonPath('data.translations.en.field', 'Engineering')->json('data');
        $this->assertSame('Engineering', Scholarship::findOrFail($item['id'])->translations['en']['field']);
        $this->getJson('/api/scholarships?search=Engineering')->assertOk()->assertJsonCount(1, 'data');
        $payload['translations']['en']['field'] = str_repeat('x', 101);
        $payload['translations']['en']['summary'] = str_repeat('x', 2001);
        $payload['translations']['en']['title'] = str_repeat('x', 256);
        $this->putJson('/api/scholarships/'.$item['id'], $payload)->assertUnprocessable()->assertJsonValidationErrors(['translations.en.title', 'translations.en.field', 'translations.en.summary']);
        $payload['translations']['en'] = ['title' => 'Award', 'eligibility' => 'Legacy'];
        $this->putJson('/api/scholarships/'.$item['id'], $payload)->assertUnprocessable()->assertJsonValidationErrors('translations.en');
        $payload['translations']['en'] = ['title' => 'Award', 'provider' => 'Old provider'];
        $this->putJson('/api/scholarships/'.$item['id'], $payload)->assertUnprocessable()->assertJsonValidationErrors('translations.en');
    }

    public function test_migration_moves_existing_sections_into_the_description(): void
    {
        $migration = require database_path('migrations/2026_12_30_020029_simplify_scholarships.php');
        $migration->down();
        $item = Scholarship::create(['slug' => 'legacy', 'status' => 'published', 'translations' => ['en' => ['title' => 'Award', 'overview' => 'Original text', 'eligibility' => 'Old requirement', 'benefits' => 'Old benefit', 'documents' => 'Old document', 'seo_title' => 'Old SEO']]]);
        $migration->up();
        $translation = $item->fresh()->translations['en'];
        $this->assertArrayNotHasKey('eligibility', $translation);
        $this->assertArrayNotHasKey('benefits', $translation);
        $this->assertArrayNotHasKey('documents', $translation);
        $this->assertArrayNotHasKey('seo_title', $translation);
        $text = json_encode($translation['overview']);
        $this->assertStringContainsString('Original text', $text);
        $this->assertStringContainsString('Old requirement', $text);
        $this->assertStringContainsString('Old benefit', $text);
        $this->assertStringContainsString('Old document', $text);
    }

    public function test_provider_migration_removes_only_provider_from_translations(): void
    {
        $item = Scholarship::create(['slug' => 'old-provider', 'status' => 'draft', 'translations' => ['en' => ['title' => 'Award', 'provider' => 'Example university', 'field' => 'Engineering']]]);
        $migration = require database_path('migrations/2026_12_30_022736_remove_provider_from_scholarships.php');
        $migration->up();
        $translation = $item->fresh()->translations['en'];
        $this->assertArrayNotHasKey('provider', $translation);
        $this->assertSame('Engineering', $translation['field']);
        $this->assertSame('Award', $translation['title']);
    }
}
