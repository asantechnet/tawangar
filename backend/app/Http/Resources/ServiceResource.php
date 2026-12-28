<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class ServiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'icon' => $this->icon,
            'media_id' => $this->media_id,
            'image' => $this->media && Storage::disk('public')->exists($this->media->path) ? $this->media->url() : null,
            'created_at' => $this->created_at?->copy()->setTimezone('Asia/Kabul')->toDateString(),
            'translations' => $this->translations->keyBy('locale')->map(fn ($item) => [
                'title' => $item->title,
                'description' => $item->description,
            ]),
        ];
    }
}
