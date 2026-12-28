<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MediaItem;
use App\Models\StudyCountry;
use App\Rules\SafeTipTapDocument;
use App\Services\CountryDetailsService;
use App\StudyCountryContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class StudyCountryController extends Controller
{
    public function publicIndex(Request $request): JsonResponse
    {
        $input = $request->validate(['all' => ['sometimes', 'boolean'], 'limit' => ['sometimes', 'integer', 'min:1', 'max:5']]);
        $query = StudyCountry::query()->with('media')->orderBy('position')->orderBy('id');
        if (empty($input['all'])) {
            $query->limit($input['limit'] ?? 5);
        }

        return response()->json(['data' => $query->get()->map(fn ($item) => $this->format($item))]);
    }

    public function publicShow(string $code): JsonResponse
    {
        $item = $this->findPublicCountry($code)->load('media');

        return response()->json(['data' => $this->format($item)]);
    }

    public function publicDetails(string $code, CountryDetailsService $details): JsonResponse
    {
        $country = $this->findPublicCountry($code);

        return response()->json(['data' => $details->get($country->country_code)]);
    }

    private function findPublicCountry(string $identifier): StudyCountry
    {
        return StudyCountry::query()->where(function ($query) use ($identifier) {
            $query->where('slug', strtolower($identifier));
            if (preg_match('/^[a-z]{2}$/i', $identifier)) {
                $query->orWhere('country_code', strtoupper($identifier));
            }
        })->firstOrFail();
    }

    public function index(Request $request): JsonResponse
    {
        $input = $request->validate(['search' => ['nullable', 'string', 'max:100'], 'page' => ['nullable', 'integer', 'min:1']]);
        $query = StudyCountry::query()->with('media')->orderBy('position')->orderBy('id');
        if (! empty($input['search'])) {
            $query->where('translations', 'like', '%'.str_replace(['%', '_'], ['\\%', '\\_'], $input['search']).'%');
        }
        $items = $query->paginate(15);

        return response()->json(['data' => $items->getCollection()->map(fn ($item) => $this->format($item)), 'meta' => ['total' => $items->total(), 'last_page' => $items->lastPage()]]);
    }

    public function show(StudyCountry $studyCountry): JsonResponse
    {
        return response()->json(['data' => $this->format($studyCountry->load('media'))]);
    }

    public function store(Request $request): JsonResponse
    {
        return $this->save($request, null);
    }

    public function update(Request $request, StudyCountry $studyCountry): JsonResponse
    {
        return $this->save($request, $studyCountry);
    }

    private function save(Request $request, ?StudyCountry $item): JsonResponse
    {
        $rules = [
            'country_code' => ['required', 'string', 'regex:/^[A-Z]{2}$/', Rule::unique('study_countries', 'country_code')->ignore($item?->id)],
            'position' => ['required', 'integer', 'min:1', 'max:10000'],
            'reading_minutes' => ['sometimes', 'required', 'integer', 'min:1', 'max:999'],
            'media_id' => ['nullable', 'integer', Rule::exists('media_items', 'id')->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp'])],
            'translations' => ['required', 'array:en,fa,ps,tr,de', 'required_array_keys:en,fa,ps,tr,de'],
        ];
        foreach (['students_in_process', 'visas_approved', 'admissions', 'partner_universities'] as $counter) {
            $rules[$counter] = ['sometimes', 'nullable', 'integer', 'min:0', 'max:1000000000'];
        }
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $lang) {
            $rules["translations.$lang"] = ['required', 'array:title,description,short_description,body'];
            $rules["translations.$lang.title"] = ['required', 'string', 'max:100'];
            // This is the plain-text representation of the rich-text full description.
            // Full descriptions intentionally have no character limit.
            $rules["translations.$lang.description"] = ['required', 'string'];
            $rules["translations.$lang.short_description"] = ['sometimes', 'required', 'string', 'max:500'];
            $rules["translations.$lang.body"] = ['sometimes', 'required', 'array', new SafeTipTapDocument];
        }
        $data = $request->validate($rules);
        $data['translations'] = StudyCountryContent::upgrade($data['translations']);
        $data['reading_minutes'] ??= $item?->reading_minutes ?? 5;
        $data['media_id'] = $data['media_id'] ?? null;
        if ($data['media_id'] !== null) {
            $media = MediaItem::query()->findOrFail($data['media_id']);
            if ($media->file_size > 5 * 1024 * 1024 || ! Storage::disk('public')->exists($media->path)) {
                return response()->json(['message' => 'The selected image is unavailable.', 'errors' => ['media_id' => ['The selected image is unavailable.']]], 422);
            }
        }
        $saved = DB::transaction(function () use ($item, $data) {
            $items = StudyCountry::query()->orderBy('position')->orderBy('id')->lockForUpdate()->get();
            $item = $item ? $items->firstWhere('id', $item->id) : new StudyCountry;
            abort_unless($item, 404);
            $other = $items->reject(fn ($row) => $row->id === $item->id)->values();
            $position = min($data['position'], $other->count() + 1);
            $item->fill($data);
            $item->position = $position;
            $item->save();
            $ordered = $other->all();
            array_splice($ordered, $position - 1, 0, [$item]);
            foreach ($ordered as $index => $row) {
                if ($row->position !== $index + 1) {
                    $row->position = $index + 1;
                    $row->save();
                }
            }

            return $item->fresh('media');
        });

        return response()->json(['data' => $this->format($saved)], $item ? 200 : 201);
    }

    public function destroy(StudyCountry $studyCountry): JsonResponse
    {
        DB::transaction(function () use ($studyCountry): void {
            $items = StudyCountry::query()->orderBy('position')->orderBy('id')->lockForUpdate()->get();
            $items->firstWhere('id', $studyCountry->id)?->delete();
            foreach ($items->reject(fn ($row) => $row->id === $studyCountry->id)->values() as $i => $row) {
                $row->position = $i + 1;
                $row->save();
            }
        });

        return response()->json(null, 204);
    }

    private function format(StudyCountry $item): array
    {
        return ['id' => $item->id, 'country_code' => $item->country_code, 'slug' => $item->slug, 'translations' => StudyCountryContent::upgrade($item->translations ?? []), 'position' => $item->position, 'reading_minutes' => $item->reading_minutes, 'students_in_process' => $item->students_in_process, 'visas_approved' => $item->visas_approved, 'admissions' => $item->admissions, 'partner_universities' => $item->partner_universities, 'media_id' => $item->media_id, 'image' => $item->media && Storage::disk('public')->exists($item->media->path) ? $item->media->url() : null, 'created_at' => $item->created_at?->toIso8601String()];
    }
}
