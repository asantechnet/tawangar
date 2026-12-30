<?php

namespace Tests\Feature;

use App\Models\MediaItem;
use App\Models\Partner;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PartnerTest extends TestCase
{
    use RefreshDatabase;

    public function test_partner_management_pagination_and_media_protection(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('media/logo.jpg', 'image');
        $media = MediaItem::query()->create(['path' => 'media/logo.jpg', 'original_name' => 'logo.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
        $this->postJson('/api/partners', ['media_id' => $media->id])->assertUnauthorized();
        $this->actingAs(User::factory()->create());
        $item = $this->postJson('/api/partners', ['media_id' => $media->id])->assertCreated()->json('data');
        for ($i = 2; $i <= 21; $i++) {
            Partner::query()->create(['media_id' => $media->id, 'position' => $i]);
        }
        $this->getJson('/api/public/partners')->assertOk()->assertJsonPath('meta.total', 21)->assertJsonPath('meta.last_page', 2)->assertJsonCount(20, 'data');
        $this->getJson('/api/public/partners?page=2')->assertOk()->assertJsonCount(1, 'data');
        $this->deleteJson('/api/media/'.$media->id)->assertConflict();
        $this->deleteJson('/api/partners/'.$item['id'])->assertNoContent();
    }

    public function test_reordering_moves_other_partners_and_deleting_closes_the_gap(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('media/logo.jpg', 'image');
        $media = MediaItem::query()->create(['path' => 'media/logo.jpg', 'original_name' => 'logo.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 100]);
        $this->actingAs(User::factory()->create());
        $first = $this->postJson('/api/partners', ['media_id' => $media->id])->assertCreated()->json('data.id');
        $second = $this->postJson('/api/partners', ['media_id' => $media->id])->assertCreated()->json('data.id');
        $third = $this->postJson('/api/partners', ['media_id' => $media->id])->assertCreated()->json('data.id');
        $this->putJson('/api/partners/'.$third, ['position' => 1])->assertOk()->assertJsonPath('data.position', 1);
        $this->getJson('/api/public/partners')->assertJsonPath('data.0.id', $third)->assertJsonPath('data.1.id', $first)->assertJsonPath('data.2.id', $second);
        $this->putJson('/api/partners/'.$third, ['position' => 0])->assertUnprocessable()->assertJsonValidationErrors('position');
        $this->deleteJson('/api/partners/'.$first)->assertNoContent();
        $this->getJson('/api/public/partners')->assertJsonPath('data.1.id', $second)->assertJsonPath('data.1.position', 2);
    }
}
