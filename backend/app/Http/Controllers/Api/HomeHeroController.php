<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HomeHeroSetting;
use App\Models\MediaItem;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class HomeHeroController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json(['data' => $this->content(false)]);
    }

    public function edit(): JsonResponse
    {
        return response()->json(['data' => $this->content(true)]);
    }

    public function update(Request $request): JsonResponse
    {
        $rules = [
            'translations' => ['required', 'array:en,fa,ps,tr,de', 'required_array_keys:en,fa,ps,tr,de'],
            'media_id' => ['nullable', 'integer', Rule::prohibitedIf($request->boolean('use_initial_image')), Rule::exists('media_items', 'id')->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp']), function (string $attribute, mixed $value, Closure $fail): void {
                $media = MediaItem::query()->find($value);
                if ($media && ($media->file_size > 5 * 1024 * 1024 || ! Storage::disk('public')->exists($media->path))) {
                    $fail('The selected image is unavailable or too large.');
                }
            }],
            'use_initial_image' => ['required', 'boolean'],
        ];
        foreach (['media_id_2', 'media_id_3'] as $field) {
            $rules[$field] = ['nullable', 'integer', Rule::exists('media_items', 'id')->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp']), function (string $attribute, mixed $value, Closure $fail): void {
                $media = MediaItem::query()->find($value);
                if ($media && ($media->file_size > 5 * 1024 * 1024 || ! Storage::disk('public')->exists($media->path))) {
                    $fail('The selected image is unavailable or too large.');
                }
            }];
        }
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            $rules["translations.$locale"] = ['required', 'array:subtitle,title,description'];
            foreach (['subtitle' => 55, 'title' => 80, 'description' => 260] as $field => $limit) {
                $rules["translations.$locale.$field"] = ['required', 'string', "max:$limit"];
            }
        }
        $validated = $request->validate($rules);
        DB::transaction(function () use ($validated): void {
            foreach (['media_id', 'media_id_2', 'media_id_3'] as $field) {
                if (! empty($validated[$field])) {
                    MediaItem::query()->whereKey($validated[$field])->lockForUpdate()->firstOrFail();
                }
            }
            $setting = HomeHeroSetting::query()->where('site_key', 'site')->lockForUpdate()->firstOrNew(['site_key' => 'site']);
            $setting->fill($validated)->save();
        });

        return response()->json(['data' => $this->content(true)]);
    }

    private function content(bool $editing): array
    {
        $setting = HomeHeroSetting::query()->where('site_key', 'site')->first();
        $fields = ['media_id', 'media_id_2', 'media_id_3'];
        $ids = array_filter(array_map(fn (string $field) => $setting?->$field, $fields));
        $media = MediaItem::query()->whereKey($ids)->get()->keyBy('id');
        $images = array_map(function (string $field) use ($setting, $media): ?string {
            $image = $media->get($setting?->$field);

            return $image && Storage::disk('public')->exists($image->path) ? $image->url() : null;
        }, $fields);
        $content = [
            'translations' => $setting ? $setting->translations : json_decode(file_get_contents(resource_path('home-hero-defaults.json')), true, 512, JSON_THROW_ON_ERROR),
            'image' => $images[0],
            'images' => $images,
            'initial_image' => $setting ? $setting->use_initial_image : false,
        ];
        if ($editing) {
            $content['media_id'] = $setting?->media_id;
            $content['media_id_2'] = $setting?->media_id_2;
            $content['media_id_3'] = $setting?->media_id_3;
        }

        return $content;
    }
}
