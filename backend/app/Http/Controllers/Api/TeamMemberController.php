<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MediaItem;
use App\Models\TeamMember;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class TeamMemberController extends Controller
{
    public function publicIndex(Request $request): JsonResponse
    {
        $input = $request->validate(['all' => ['sometimes', 'boolean'], 'page' => ['sometimes', 'integer', 'min:1']]);
        $query = TeamMember::query()->with('media')->orderBy('position')->orderBy('id');
        if (isset($input['page'])) {
            $items = $query->paginate(8);

            return response()->json(['data' => $items->getCollection()->map(fn (TeamMember $item) => $this->format($item, false)), 'meta' => ['total' => $items->total(), 'last_page' => $items->lastPage(), 'current_page' => $items->currentPage()]]);
        }
        if (empty($input['all'])) {
            $query->limit(6);
        }

        return response()->json(['data' => $query->get()->map(fn (TeamMember $item) => $this->format($item, false))]);
    }

    public function index(Request $request): JsonResponse
    {
        $input = $request->validate(['search' => ['nullable', 'string', 'max:100'], 'page' => ['nullable', 'integer', 'min:1']]);
        $query = TeamMember::query()->with('media')->orderBy('position')->orderBy('id');
        if ($search = trim($input['search'] ?? '')) {
            $query->where('translations', 'like', '%'.str_replace(['%', '_'], ['\\%', '\\_'], $search).'%');
        }
        $items = $query->paginate(12);

        return response()->json(['data' => $items->getCollection()->map(fn (TeamMember $item) => $this->format($item, true)), 'meta' => ['total' => $items->total(), 'last_page' => $items->lastPage()]]);
    }

    public function show(TeamMember $teamMember): JsonResponse
    {
        return response()->json(['data' => $this->format($teamMember->load('media'), true)]);
    }

    public function store(Request $request): JsonResponse
    {
        return $this->save($request, null);
    }

    public function update(Request $request, TeamMember $teamMember): JsonResponse
    {
        return $this->save($request, $teamMember);
    }

    private function save(Request $request, ?TeamMember $teamMember): JsonResponse
    {
        $rules = [
            'media_id' => ['nullable', 'integer', Rule::exists('media_items', 'id')->whereIn('mime_type', ['image/jpeg', 'image/png', 'image/webp'])],
            'position' => ['required', 'integer', 'min:1', 'max:10000'],
            'phone' => ['nullable', 'string', 'max:30', 'regex:/^\+?[0-9][0-9 ()-]*$/'],
            'instagram' => ['nullable', 'url:http,https', 'max:2048'],
            'linkedin' => ['nullable', 'url:http,https', 'max:2048'],
            'email' => ['nullable', 'email', 'max:254'],
            'translations' => ['required', 'array:en,fa,ps,tr,de'],
        ];
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            $rules["translations.$locale"] = ['sometimes', 'array:name,role'];
            $rules["translations.$locale.name"] = ['nullable', 'string', 'max:100'];
            $rules["translations.$locale.role"] = ['nullable', 'string', 'max:100'];
        }
        $data = $request->validate($rules);
        $saved = DB::transaction(function () use ($teamMember, $data) {
            if (! empty($data['media_id'])) {
                $media = MediaItem::query()->whereKey($data['media_id'])->lockForUpdate()->firstOrFail();
                if ($media->file_size > 5 * 1024 * 1024 || ! Storage::disk('public')->exists($media->path)) {
                    throw ValidationException::withMessages(['media_id' => 'The selected image is unavailable.']);
                }
            }
            $items = TeamMember::query()->orderBy('position')->orderBy('id')->lockForUpdate()->get();
            $item = $teamMember ? $items->firstWhere('id', $teamMember->id) : new TeamMember;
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

        return response()->json(['data' => $this->format($saved, true)], $teamMember ? 200 : 201);
    }

    public function destroy(TeamMember $teamMember): JsonResponse
    {
        DB::transaction(function () use ($teamMember): void {
            $items = TeamMember::query()->orderBy('position')->orderBy('id')->lockForUpdate()->get();
            $items->firstWhere('id', $teamMember->id)?->delete();
            foreach ($items->reject(fn ($row) => $row->id === $teamMember->id)->values() as $index => $row) {
                if ($row->position !== $index + 1) {
                    $row->update(['position' => $index + 1]);
                }
            }
        });

        return response()->json(null, 204);
    }

    private function format(TeamMember $item, bool $editing): array
    {
        return [
            'id' => $item->id,
            'translations' => $item->translations,
            'phone' => $item->phone,
            'instagram' => $item->instagram,
            'linkedin' => $item->linkedin,
            'email' => $item->email,
            'position' => $item->position,
            'image' => $item->media && Storage::disk('public')->exists($item->media->path) ? $item->media->url() : null,
            'created_at' => $item->created_at?->toIso8601String(),
            ...($editing ? ['media_id' => $item->media_id] : []),
        ];
    }
}
