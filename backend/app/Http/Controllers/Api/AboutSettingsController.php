<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AboutSetting;
use App\Models\MediaItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class AboutSettingsController extends Controller
{
    public function show(): JsonResponse
    {
        $setting = AboutSetting::query()->where('site_key', 'site')->first();

        return response()->json(['data' => $this->content($setting, false)]);
    }

    public function edit(): JsonResponse
    {
        $setting = AboutSetting::query()->where('site_key', 'site')->first();

        return response()->json(['data' => $this->content($setting, true)]);
    }

    public function update(Request $request): JsonResponse
    {
        $rules = [];
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            foreach (['home', 'overview', 'approach'] as $section) {
                $prefix = "translations.$locale.$section";
                $rules[$prefix] = ['required', 'array'];
                $rules["$prefix.title"] = ['required', 'string', 'max:80'];
                $rules["$prefix.paragraph"] = ['required', 'string', $section === 'home' ? 'max:1000' : 'max:500'];
            }
            $rules["translations.$locale.home.subtitle"] = ['required', 'string', 'max:80'];
            $rules["translations.$locale.intro"] = ['sometimes', 'array:title,paragraph'];
            $rules["translations.$locale.intro.title"] = ['nullable', 'string', 'max:80'];
            $rules["translations.$locale.intro.paragraph"] = ['nullable', 'string', 'max:500'];
        }
        $rules['translations'] = ['required', 'array:en,fa,ps,tr,de', 'required_array_keys:en,fa,ps,tr,de'];
        foreach (['home_media_id', 'overview_media_id', 'approach_media_id', 'intro_media_id'] as $field) {
            $rules[$field] = ['nullable', 'integer', Rule::exists('media_items', 'id')->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp'])];
        }
        $rules['counters'] = ['sometimes', 'array:students_in_process,visas_approved,admissions,partner_universities'];
        foreach (['students_in_process', 'visas_approved', 'admissions', 'partner_universities'] as $counter) {
            $rules["counters.$counter"] = ['nullable', 'integer', 'min:0', 'max:1000000000'];
        }
        $validated = $request->validate($rules);
        $translations = [];
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            foreach (['home', 'overview', 'approach'] as $section) {
                $allowed = $section === 'home' ? ['subtitle', 'title', 'paragraph'] : ['title', 'paragraph'];
                $translations[$locale][$section] = array_intersect_key(
                    $validated['translations'][$locale][$section],
                    array_flip($allowed),
                );
            }
            if (array_key_exists('intro', $validated['translations'][$locale])) {
                $translations[$locale]['intro'] = $validated['translations'][$locale]['intro'];
            }
        }
        $validated['translations'] = $translations;
        $setting = DB::transaction(function () use ($validated): AboutSetting {
            $setting = AboutSetting::query()->where('site_key', 'site')->lockForUpdate()->firstOrNew(['site_key' => 'site']);
            $existing = $setting->translations ?? [];
            foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
                if (! array_key_exists('intro', $validated['translations'][$locale]) && isset($existing[$locale]['intro'])) {
                    $validated['translations'][$locale]['intro'] = $existing[$locale]['intro'];
                }
            }
            $setting->fill($validated);
            $setting->save();

            return $setting;
        });

        return response()->json(['data' => $this->content($setting, true)]);
    }

    private function content(?AboutSetting $setting, bool $includeMediaIds): array
    {
        $images = [];
        foreach (['home', 'overview', 'approach', 'intro'] as $section) {
            $id = $setting?->{"{$section}_media_id"};
            $media = $id ? MediaItem::query()->find($id) : null;
            $images[$section] = $media && Storage::disk('public')->exists($media->path) ? $media->url() : null;
        }

        $content = ['translations' => $setting?->translations, 'images' => $images, 'counters' => $setting?->counters];
        if ($includeMediaIds) {
            $content['media_ids'] = $setting ? [
                'home' => $setting->home_media_id,
                'overview' => $setting->overview_media_id,
                'approach' => $setting->approach_media_id,
                'intro' => $setting->intro_media_id,
            ] : null;
        }

        return $content;
    }
}
