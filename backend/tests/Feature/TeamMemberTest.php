<?php

namespace Tests\Feature;

use App\Models\MediaItem;
use App\Models\TeamMember;
use App\Models\User;
use Database\Seeders\TeamMemberSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TeamMemberTest extends TestCase
{
    use RefreshDatabase;

    public function test_roster_seeding_is_repeatable_and_public_results_are_paginated(): void
    {
        $this->seed(TeamMemberSeeder::class);
        $first = TeamMember::query()->orderBy('position')->firstOrFail();
        $first->update(['instagram' => 'https://instagram.com/realprofile']);
        $this->seed(TeamMemberSeeder::class);
        $this->assertDatabaseCount('team_members', 12);
        $this->assertSame('https://instagram.com/realprofile', $first->fresh()->instagram);
        $this->assertSame('https://twitter.com', $first->fresh()->twitter);
        $this->assertSame('info@example.com', $first->fresh()->email);
        $kamila = TeamMember::query()->get()->first(fn (TeamMember $member): bool => ($member->translations['en']['name'] ?? '') === 'Kamila Naimi');
        $this->assertSame('https://twitter.com', $kamila->twitter);
        $this->getJson('/api/public/team-members?page=1')->assertOk()->assertJsonCount(8, 'data')->assertJsonPath('data.0.translations.en.name', 'Sayed Zia Ashna')->assertJsonPath('data.0.image', null)->assertJsonPath('meta.last_page', 2);
        $this->getJson('/api/public/team-members?page=2')->assertOk()->assertJsonCount(4, 'data')->assertJsonPath('data.3.translations.en.name', 'Walid Bais');
    }

    public function test_team_member_can_be_saved_without_an_image(): void
    {
        $this->actingAs(User::factory()->create());
        $payload = ['media_id' => null, 'position' => 1, 'twitter' => 'https://twitter.com/example', 'translations' => ['en' => ['name' => 'Sara', 'role' => 'Adviser']]];
        $id = $this->postJson('/api/team-members', $payload)->assertCreated()->assertJsonPath('data.image', null)->assertJsonPath('data.twitter', 'https://twitter.com/example')->json('data.id');
        $this->putJson('/api/team-members/'.$id, $payload)->assertOk()->assertJsonPath('data.media_id', null)->assertJsonPath('data.twitter', 'https://twitter.com/example');
        $this->putJson('/api/team-members/'.$id, [...$payload, 'twitter' => 'javascript:alert(1)'])->assertUnprocessable()->assertJsonValidationErrors('twitter');
    }

    public function test_management_order_validation_and_media_protection(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('media/team.jpg', 'image');
        $media = MediaItem::query()->create(['path' => 'media/team.jpg', 'original_name' => 'team.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
        $payload = ['media_id' => $media->id, 'position' => 1, 'translations' => ['en' => ['name' => 'Sara', 'role' => 'Adviser'], 'fa' => ['name' => 'سارا', 'role' => 'مشاور']], 'instagram' => 'https://instagram.com/example', 'twitter' => 'https://x.com/example', 'linkedin' => 'https://linkedin.com/in/example', 'email' => 'sara@example.com'];
        $this->postJson('/api/team-members', $payload)->assertUnauthorized();
        $this->actingAs(User::factory()->create());
        $first = $this->postJson('/api/team-members', $payload)->assertCreated()->assertJsonPath('data.translations.fa.name', 'سارا')->json('data.id');
        $second = $this->postJson('/api/team-members', $payload)->assertCreated()->json('data.id');
        $this->getJson('/api/public/team-members?all=1')->assertOk()->assertJsonPath('data.0.id', $second)->assertJsonPath('data.1.id', $first)->assertJsonPath('data.0.instagram', 'https://instagram.com/example')->assertJsonMissingPath('data.0.media_id');
        $this->putJson('/api/team-members/'.$first, [...$payload, 'instagram' => 'javascript:alert(1)'])->assertUnprocessable()->assertJsonValidationErrors('instagram');
        $this->putJson('/api/team-members/'.$first, [...$payload, 'email' => 'bad'])->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->putJson('/api/team-members/'.$first, $payload)->assertOk();
        $this->getJson('/api/public/team-members?all=1')->assertJsonPath('data.0.id', $first);
        $this->deleteJson('/api/media/'.$media->id)->assertConflict()->assertJsonPath('usage.0', 'team.image');
        $this->deleteJson('/api/team-members/'.$first)->assertNoContent();
        $this->assertSame(1, TeamMember::query()->findOrFail($second)->position);
        Storage::disk('public')->assertExists($media->path);
    }
}
