<?php

namespace Tests\Feature;

use App\Models\ProcessStep;
use App\Models\User;
use Database\Seeders\ProcessStepSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProcessStepTest extends TestCase
{
    use RefreshDatabase;

    public function test_seed_provides_localized_steps_without_duplicating_them(): void
    {
        $this->seed(ProcessStepSeeder::class);
        $this->seed(ProcessStepSeeder::class);
        $this->assertDatabaseCount('process_steps', 3);
        $this->getJson('/api/public/process-steps')->assertOk()->assertJsonPath('data.0.translations.en.title', 'Consultation and Planning')->assertJsonPath('data.2.icon', 'visa');
        foreach (ProcessStep::query()->get() as $step) {
            foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
                $this->assertNotEmpty($step->translations[$locale]['title']);
                $this->assertNotEmpty($step->translations[$locale]['description']);
            }
        }
    }

    public function test_steps_require_authentication_and_validate_all_languages(): void
    {
        $this->getJson('/api/process-steps')->assertUnauthorized();
        $this->postJson('/api/process-steps', [])->assertUnauthorized();
        $this->actingAs(User::factory()->create());
        $this->postJson('/api/process-steps', [])->assertUnprocessable()->assertJsonValidationErrors(['icon', 'position', 'translations']);
        $payload = $this->payload('First');
        $payload['translations']['tr']['title'] = '';
        $payload['icon'] = 'invalid';
        $this->postJson('/api/process-steps', $payload)->assertUnprocessable()->assertJsonValidationErrors(['icon', 'translations.tr.title']);
        $this->assertDatabaseCount('process_steps', 0);
    }

    public function test_steps_are_ordered_translated_updated_and_deleted(): void
    {
        $this->actingAs(User::factory()->create());
        $first = $this->postJson('/api/process-steps', $this->payload('First'))->assertCreated()->json('data.id');
        $second = $this->postJson('/api/process-steps', $this->payload('Second'))->assertCreated()->json('data.id');
        $this->getJson('/api/public/process-steps')->assertOk()->assertJsonPath('data.0.id', $second)->assertJsonPath('data.1.id', $first)->assertJsonPath('data.0.translations.de.title', 'Second de');
        $this->putJson("/api/process-steps/$first", $this->payload('Edited'))->assertOk()->assertJsonPath('data.position', 1);
        $this->getJson('/api/process-steps')->assertJsonPath('data.0.id', $first)->assertJsonPath('data.1.position', 2);
        $this->deleteJson("/api/process-steps/$first")->assertNoContent();
        $this->assertSame(1, ProcessStep::query()->findOrFail($second)->position);
        $this->getJson("/api/process-steps/$first")->assertNotFound();
    }

    private function payload(string $title): array
    {
        return ['icon' => 'documentation', 'position' => 1, 'translations' => collect(['en', 'fa', 'ps', 'tr', 'de'])->mapWithKeys(fn ($locale) => [$locale => ['title' => "$title $locale", 'description' => "Description $locale"]])->all()];
    }
}
