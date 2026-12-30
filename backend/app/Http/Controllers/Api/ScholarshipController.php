<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MediaItem;
use App\Models\Scholarship;
use App\Rules\SafeTipTapDocument;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ScholarshipController extends Controller
{
    private function format(Scholarship $item): array
    {
        $data = $item->toArray();
        unset($data['media']);
        $data['image'] = $item->media && Storage::disk('public')->exists($item->media->path) ? $item->media->url() : null;

        return $data;
    }

    public function index(Request $request)
    {
        return $this->listing($request, false);
    }

    public function publicIndex(Request $request)
    {
        return $this->listing($request, true);
    }

    private function listing(Request $request, bool $public)
    {
        $input = $request->validate(['search' => ['nullable', 'string', 'max:100'], 'status' => ['nullable', Rule::in(['draft', 'published'])], 'country' => ['nullable', 'string', 'max:100'], 'degree' => ['nullable', 'string', 'max:100'], 'funding' => ['nullable', 'string', 'max:100'], 'deadline' => ['nullable', Rule::in(['today', 'three_days', 'week', 'month'])], 'page' => ['nullable', 'integer', 'min:1']]);
        $query = Scholarship::query()->with('media')->when($public, fn ($q) => $q->where('status', 'published'));
        if (! $public && ! empty($input['status'])) {
            $query->where('status', $input['status']);
        }
        foreach (['country', 'degree', 'funding'] as $field) {
            if (! empty($input[$field])) {
                $query->where($field, $input[$field]);
            }
        }
        if ($search = trim($input['search'] ?? '')) {
            $term = '%'.str_replace(['%', '_'], ['\\%', '\\_'], $search).'%';
            $query->where(function ($query) use ($term): void {
                foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
                    foreach (['title', 'summary', 'field'] as $field) {
                        $query->orWhere("translations->{$locale}->{$field}", 'like', $term);
                    }
                }
            });
        }
        if (! empty($input['deadline'])) {
            $today = now('Asia/Kabul')->startOfDay();
            $until = match ($input['deadline']) {
                'today' => $today->copy(), 'three_days' => $today->copy()->addDays(3), 'week' => $today->copy()->endOfWeek(), 'month' => $today->copy()->endOfMonth()
            };
            $query->whereDate('deadline', '>=', $today->toDateString())->whereDate('deadline', '<=', $until->toDateString());
        }
        $items = $query->latest('id')->paginate(12);
        $options = Scholarship::query()->when($public, fn ($q) => $q->where('status', 'published'))->get(['country', 'degree', 'funding']);

        return response()->json(['data' => $items->getCollection()->map(fn ($item) => $this->format($item)), 'meta' => ['total' => $items->total(), 'last_page' => $items->lastPage(), 'current_page' => $items->currentPage()], 'filters' => collect(['country', 'degree', 'funding'])->mapWithKeys(fn ($key) => [$key => $options->pluck($key)->filter()->unique()->sort()->values()])]);
    }

    public function show(Scholarship $scholarship)
    {
        return response()->json(['data' => $this->format($scholarship->load('media'))]);
    }

    public function publicShow(string $slug)
    {
        return response()->json(['data' => $this->format(Scholarship::query()->with('media')->where('status', 'published')->where('slug', $slug)->firstOrFail())]);
    }

    public function store(Request $request)
    {
        return $this->save($request, new Scholarship);
    }

    public function update(Request $request, Scholarship $scholarship)
    {
        return $this->save($request, $scholarship);
    }

    private function save(Request $request, Scholarship $item)
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(['draft', 'published'])],
            'media_id' => ['nullable', 'integer', Rule::exists('media_items', 'id')->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp'])],
            'country' => ['nullable', 'string', 'regex:/^[A-Z]{2}$/'], 'degree' => ['nullable', Rule::in(['bachelor', 'master', 'doctorate'])], 'funding' => ['nullable', Rule::in(['full', 'partial', 'tuition'])],
            'deadline' => ['nullable', 'date_format:Y-m-d'], 'official_url' => ['nullable', 'url:http,https', 'max:2048'],
            'translations' => ['required', 'array:en,fa,ps,tr,de'], 'translations.en.title' => ['required', 'string', 'max:255'],
            'translations.*' => ['array:title,summary,overview,field'],
            'translations.*.title' => ['nullable', 'string', 'max:255'],
            'translations.*.summary' => ['nullable', 'string', 'max:2000'], 'translations.*.field' => ['nullable', 'string', 'max:100'], 'translations.*.overview' => ['nullable', 'array', new SafeTipTapDocument],
        ]);
        $new = ! $item->exists;
        $saved = DB::transaction(function () use ($item, $data, $new) {
            if (! empty($data['media_id'])) {
                $media = MediaItem::query()->whereKey($data['media_id'])->lockForUpdate()->firstOrFail();
                if (! Storage::disk('public')->exists($media->path)) {
                    throw ValidationException::withMessages(['media_id' => 'The selected image is unavailable.']);
                }
            }
            if ($new) {
                $item->slug = (Str::slug($data['translations']['en']['title']) ?: 'scholarship').'-'.strtolower((string) Str::ulid());
            }
            $item->fill($data)->save();

            return $item->fresh('media');
        });

        return response()->json(['data' => $this->format($saved)], $new ? 201 : 200);
    }

    public function destroy(Scholarship $scholarship)
    {
        $scholarship->delete();

        return response()->noContent();
    }
}
