<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MediaItem;
use App\Models\Partner;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PartnerController extends Controller
{
    private function format(Partner $item): array
    {
        return ['id' => $item->id, 'media_id' => $item->media_id, 'position' => $item->position, 'image' => $item->media && Storage::disk('public')->exists($item->media->path) ? $item->media->url() : null];
    }

    public function index()
    {
        return $this->listing();
    }

    public function publicIndex()
    {
        return $this->listing();
    }

    private function listing()
    {
        $items = Partner::query()->with('media')->orderBy('position')->orderBy('id')->paginate(20);

        return response()->json(['data' => $items->getCollection()->map(fn ($item) => $this->format($item)), 'meta' => ['total' => $items->total(), 'last_page' => $items->lastPage(), 'current_page' => $items->currentPage()]]);
    }

    public function show(Partner $partner)
    {
        return response()->json(['data' => $this->format($partner->load('media'))]);
    }

    public function store(Request $request)
    {
        return $this->save($request, new Partner);
    }

    public function update(Request $request, Partner $partner)
    {
        return $this->save($request, $partner);
    }

    private function save(Request $request, Partner $item)
    {
        $data = $request->validate(['media_id' => [$item->exists ? 'sometimes' : 'required', 'integer', Rule::exists('media_items', 'id')->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp'])], 'position' => ['sometimes', 'required', 'integer', 'min:1', 'max:10000']]);
        $new = ! $item->exists;
        $saved = DB::transaction(function () use ($item, $data) {
            if (isset($data['media_id'])) {
                $media = MediaItem::query()->whereKey($data['media_id'])->lockForUpdate()->firstOrFail();
                if (! Storage::disk('public')->exists($media->path)) {
                    throw ValidationException::withMessages(['media_id' => 'The selected image is unavailable.']);
                }
            }
            $items = Partner::query()->orderBy('position')->orderBy('id')->lockForUpdate()->get();
            if ($item->exists) {
                $item = $items->firstWhere('id', $item->id);
                abort_unless($item, 404);
            }
            $others = $items->reject(fn ($row) => $row->id === $item->id)->values();
            $position = min($data['position'] ?? ($item->exists ? $item->position : $others->count() + 1), $others->count() + 1);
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

        return response()->json(['data' => $this->format($saved)], $new ? 201 : 200);
    }

    public function destroy(Partner $partner)
    {
        DB::transaction(function () use ($partner): void {
            $items = Partner::query()->orderBy('position')->orderBy('id')->lockForUpdate()->get();
            $items->firstWhere('id', $partner->id)?->delete();
            foreach ($items->reject(fn ($row) => $row->id === $partner->id)->values() as $index => $row) {
                if ($row->position !== $index + 1) {
                    $row->update(['position' => $index + 1]);
                }
            }
        });

        return response()->noContent();
    }
}
