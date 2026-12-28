<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MediaItem;
use App\Models\Testimonial;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class TestimonialController extends Controller
{
    public function publicIndex(): JsonResponse
    {
        $items = Testimonial::query()->with('media')->latest('id')->get();

        return response()->json(['data' => $items->map(fn (Testimonial $item) => $this->format($item, false))]);
    }

    public function index(Request $request): JsonResponse
    {
        $input = $request->validate(['search' => ['nullable', 'string', 'max:100'], 'page' => ['nullable', 'integer', 'min:1']]);
        $query = Testimonial::query()->with('media')->latest('id');
        if ($search = trim($input['search'] ?? '')) {
            $query->where('translations', 'like', '%'.str_replace(['%', '_'], ['\\%', '\\_'], $search).'%');
        }
        $items = $query->paginate(12);

        return response()->json(['data' => $items->getCollection()->map(fn (Testimonial $item) => $this->format($item, true)), 'meta' => ['total' => $items->total(), 'last_page' => $items->lastPage()]]);
    }

    public function show(Testimonial $testimonial): JsonResponse
    {
        return response()->json(['data' => $this->format($testimonial->load('media'), true)]);
    }

    public function store(Request $request): JsonResponse
    {
        return $this->save($request, new Testimonial);
    }

    public function update(Request $request, Testimonial $testimonial): JsonResponse
    {
        return $this->save($request, $testimonial);
    }

    private function save(Request $request, Testimonial $item): JsonResponse
    {
        $rules = ['media_id' => ['nullable', 'integer', Rule::exists('media_items', 'id')->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp'])], 'translations' => ['required', 'array:en,fa,ps,tr,de']];
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            $rules["translations.$locale"] = ['sometimes', 'array:name,description'];
            $rules["translations.$locale.name"] = ['nullable', 'string', 'max:100'];
            $rules["translations.$locale.description"] = ['nullable', 'string', 'max:2000'];
        }
        $data = $request->validate($rules);
        foreach (['name', 'description'] as $field) {
            if (! collect($data['translations'])->contains(fn ($translation) => is_string($translation[$field] ?? null) && trim($translation[$field]) !== '')) {
                throw ValidationException::withMessages(['translations' => "A $field is required in at least one language."]);
            }
        }
        $isNew = ! $item->exists;
        $saved = DB::transaction(function () use ($item, $data) {
            if (! empty($data['media_id'])) {
                $media = MediaItem::query()->whereKey($data['media_id'])->lockForUpdate()->firstOrFail();
                if ($media->file_size > 5 * 1024 * 1024 || ! Storage::disk('public')->exists($media->path)) {
                    throw ValidationException::withMessages(['media_id' => 'The selected image is unavailable.']);
                }
            }
            $item->fill($data)->save();

            return $item->fresh('media');
        });

        return response()->json(['data' => $this->format($saved, true)], $isNew ? 201 : 200);
    }

    public function destroy(Testimonial $testimonial): JsonResponse
    {
        $testimonial->delete();

        return response()->json(null, 204);
    }

    private function format(Testimonial $item, bool $editing): array
    {
        return ['id' => $item->id, 'translations' => $item->translations, 'image' => $item->media && Storage::disk('public')->exists($item->media->path) ? $item->media->url() : null, 'created_at' => $item->created_at?->toIso8601String(), ...($editing ? ['media_id' => $item->media_id] : [])];
    }
}
