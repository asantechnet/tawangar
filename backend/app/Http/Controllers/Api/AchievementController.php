<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Achievement;
use App\Models\MediaItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AchievementController extends Controller
{
    public function publicIndex(Request $request): JsonResponse
    {
        $input = $request->validate(['all' => ['sometimes', 'boolean'], 'page' => ['sometimes', 'integer', 'min:1']]);
        $query = Achievement::query()->with('media')->orderBy('position')->orderBy('id');
        if (isset($input['page'])) {
            $items = $query->paginate(8);

            return response()->json(['data' => $items->getCollection()->map(fn (Achievement $item) => $this->format($item, false)), 'meta' => ['total' => $items->total(), 'last_page' => $items->lastPage(), 'current_page' => $items->currentPage()]]);
        }
        if (empty($input['all'])) {
            $query->limit(6);
        }

        return response()->json(['data' => $query->get()->map(fn (Achievement $item) => $this->format($item, false))]);
    }

    public function index(Request $request): JsonResponse
    {
        $input = $request->validate(['search' => ['nullable', 'string', 'max:100'], 'page' => ['nullable', 'integer', 'min:1']]);
        $query = Achievement::query()->with('media')->orderBy('position')->orderBy('id');
        if ($search = trim($input['search'] ?? '')) {
            $query->where('translations', 'like', '%'.str_replace(['%', '_'], ['\\%', '\\_'], $search).'%');
        }
        $items = $query->paginate(12);

        return response()->json(['data' => $items->getCollection()->map(fn (Achievement $item) => $this->format($item, true)), 'meta' => ['total' => $items->total(), 'last_page' => $items->lastPage()]]);
    }

    public function show(Achievement $achievement): JsonResponse
    {
        return response()->json(['data' => $this->format($achievement->load('media'), true)]);
    }

    public function store(Request $request): JsonResponse
    {
        return $this->save($request, null);
    }

    public function update(Request $request, Achievement $achievement): JsonResponse
    {
        return $this->save($request, $achievement);
    }

    private function save(Request $request, ?Achievement $achievement): JsonResponse
    {
        $rules = [
            'media_id' => ['required', 'integer', Rule::exists('media_items', 'id')->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp'])],
            'position' => ['required', 'integer', 'min:1', 'max:10000'],
            'country_code' => ['nullable', 'string', 'size:2', 'regex:/^[A-Z]{2}$/'],
            'translations' => ['required', 'array:en,fa,ps,tr,de'],
        ];
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            $rules["translations.$locale"] = ['sometimes', 'array:name,country'];
            $rules["translations.$locale.name"] = ['nullable', 'string', 'max:100'];
            $rules["translations.$locale.country"] = ['nullable', 'string', 'max:100'];
        }
        $data = $request->validate($rules);
        $saved = DB::transaction(function () use ($achievement, $data) {
            $media = MediaItem::query()->whereKey($data['media_id'])->lockForUpdate()->firstOrFail();
            if ($media->file_size > 5 * 1024 * 1024 || ! Storage::disk('public')->exists($media->path)) {
                throw ValidationException::withMessages(['media_id' => 'The selected image is unavailable.']);
            }
            $items = Achievement::query()->orderBy('position')->orderBy('id')->lockForUpdate()->get();
            $item = $achievement ? $items->firstWhere('id', $achievement->id) : new Achievement;
            abort_unless($item, 404);
            $others = $items->reject(fn ($row) => $row->id === $item->id)->values();
            $position = min($data['position'], $others->count() + 1);
            $item->fill($data);
            $item->position = $position;
            $item->save();
            $ordered = $others->all();
            array_splice($ordered, $position - 1, 0, [$item]);
            foreach ($ordered as $index => $row) {
                if ($row->position !== $index + 1) {
                    $row->update(['position' => $index + 1]);
                }
            }

            return $item->fresh('media');
        });

        return response()->json(['data' => $this->format($saved, true)], $achievement ? 200 : 201);
    }

    public function destroy(Achievement $achievement): JsonResponse
    {
        DB::transaction(function () use ($achievement): void {
            $items = Achievement::query()->orderBy('position')->orderBy('id')->lockForUpdate()->get();
            $items->firstWhere('id', $achievement->id)?->delete();
            foreach ($items->reject(fn ($row) => $row->id === $achievement->id)->values() as $index => $row) {
                if ($row->position !== $index + 1) {
                    $row->update(['position' => $index + 1]);
                }
            }
        });

        return response()->json(null, 204);
    }

    private function format(Achievement $item, bool $editing): array
    {
        return [
            'id' => $item->id,
            'translations' => $item->translations,
            'country_code' => $item->country_code,
            'position' => $item->position,
            'image' => $item->media && Storage::disk('public')->exists($item->media->path) ? $item->media->url() : null,
            'created_at' => $item->created_at?->toIso8601String(),
            ...($editing ? ['media_id' => $item->media_id] : []),
        ];
    }
}
