<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Service\SaveServiceRequest;
use App\Http\Resources\ServiceResource;
use App\Models\Service;
use App\ServiceSlug;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ServiceController extends Controller
{
    public function index(Request $request)
    {
        $input = $request->validate(['search' => ['nullable', 'string', 'max:100'], 'per_page' => ['nullable', 'integer', 'min:1', 'max:50']]);
        $query = Service::query()->where('is_active', true)->with(['translations', 'media'])->orderBy('id');
        if ($search = trim($input['search'] ?? '')) {
            $query->whereHas('translations', fn ($query) => $query->where('title', 'like', "%{$search}%"));
        }

        return ServiceResource::collection($query->paginate($input['per_page'] ?? 12));
    }

    public function publicIndex(Request $request)
    {
        $input = $request->validate(['locale' => ['required', 'in:en,fa,ps,tr,de']]);
        $services = Service::query()->where('is_active', true)->with(['translations' => fn ($query) => $query->where('locale', $input['locale'])])->orderBy('id')->get();

        return response()->json(['data' => $services->map(fn ($service) => [
            'id' => $service->id,
            'slug' => $service->slug,
            'icon' => $service->icon,
            'translation' => $service->translations->first()?->only(['title', 'description']),
        ])]);
    }

    public function publicShow(Request $request, string $identifier)
    {
        $input = $request->validate(['locale' => ['required', 'in:en,fa,ps,tr,de']]);
        $service = Service::query()->where('is_active', true)->where(function ($query) use ($identifier): void {
            $query->where('slug', strtolower($identifier));
            if (ctype_digit($identifier)) {
                $query->orWhere('id', $identifier);
            }
        })->firstOrFail();
        $service->load(['media', 'translations' => fn ($query) => $query->where('locale', $input['locale'])]);

        return response()->json(['data' => [
            'id' => $service->id,
            'slug' => $service->slug,
            'icon' => $service->icon,
            'translation' => $service->translations->first()?->only(['title', 'description']),
            'image' => $service->media && Storage::disk('public')->exists($service->media->path) ? $service->media->url() : null,
        ]]);
    }

    public function store(SaveServiceRequest $request): ServiceResource
    {
        return new ServiceResource(DB::transaction(fn () => $this->persist(new Service, $request->validated())));
    }

    public function show(Service $service): ServiceResource
    {
        abort_unless($service->is_active, 404);

        return new ServiceResource($service->load(['translations', 'media']));
    }

    public function update(SaveServiceRequest $request, Service $service): ServiceResource
    {
        abort_unless($service->is_active, 404);

        return new ServiceResource(DB::transaction(fn () => $this->persist($service, $request->validated())));
    }

    public function destroy(Service $service)
    {
        abort_unless($service->is_active, 404);
        $service->delete();

        return response()->noContent();
    }

    private function persist(Service $service, array $input): Service
    {
        if (! $service->slug) {
            $service->slug = ServiceSlug::make($input['translations']['en']['title'], fn ($candidate) => Service::query()->where('slug', $candidate)->exists());
        }
        $service->fill(['icon' => $input['icon'], 'media_id' => $input['media_id'] ?? null])->save();
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            $entry = $input['translations'][$locale] ?? null;
            if (! is_array($entry) || ! filled($entry['title'] ?? null)) {
                $service->translations()->where('locale', $locale)->delete();

                continue;
            }
            $service->translations()->updateOrCreate(['locale' => $locale], $entry);
        }

        return $service->load(['translations', 'media']);
    }
}
