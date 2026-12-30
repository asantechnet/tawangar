<?php

namespace App\Http\Controllers;

use App\Blog\BlogText;
use App\Http\Controllers\Api\BrandingController;
use App\Http\Controllers\Api\HomeHeroController;
use App\Models\BlogPost;
use App\Models\Scholarship;
use App\Models\Service;
use App\Models\StudyCountry;
use App\Models\Vacancy;
use App\StudyCountryContent;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Str;
use Throwable;

class SiteController extends Controller
{
    public function show(Request $request, ?string $path = null): Response
    {
        $seo = $this->seo();
        $segments = array_values(array_filter(explode('/', trim($path ?? '', '/')), 'strlen'));
        $locale = in_array($segments[0] ?? '', array_keys($seo), true) ? array_shift($segments) : 'en';
        $slug = implode('/', $segments);
        $aliases = ['blog' => 'media', 'jobs' => 'careers'];
        $page = $aliases[$slug] ?? $slug;
        $isDashboard = ($segments[0] ?? '') === 'dashboard';
        $isDetail = count($segments) === 2 && in_array($segments[0], ['blog', 'jobs', 'services', 'study-abroad', 'scholarships'], true) && preg_match('/^[a-z0-9-]+$/i', $segments[1]);
        $known = array_key_exists($page, $seo[$locale]['pages']) || $isDashboard || $isDetail;
        $detail = null;
        $unavailable = false;
        if ($isDetail) {
            try {
                $detail = $this->detail($segments[0], $segments[1], $locale);
                $known = $detail !== null;
            } catch (Throwable $exception) {
                report($exception);
                $known = false;
                $unavailable = true;
            }
        }
        $base = rtrim((string) config('app.url'), '/');
        $canonicalPath = ($locale === 'en' ? '' : '/'.$locale).($page === '' ? ($locale === 'en' ? '/' : '') : '/'.$page);
        $canonical = $base.$canonicalPath;
        $initialData = [];
        try {
            $initialData['branding'] = app(BrandingController::class)->show()->resolve($request);
            if ($slug === '') {
                $initialData['hero'] = app(HomeHeroController::class)->show()->getData(true)['data'];
            }
        } catch (Throwable $exception) {
            report($exception);
        }
        $assets = $this->assets();
        $assetBase = $assets['dev'] ?? asset('site');
        $heroImage = $slug === '' && isset($initialData['hero'])
            ? ($initialData['hero']['images'][0] ?? $assetBase.'/assets/media/hero-image.webp')
            : null;
        $pageName = ($detail['title'] ?? null) ?: ($seo[$locale]['pages'][$page] ?? $seo[$locale]['name']);
        $title = $page === '' ? $seo[$locale]['name'] : $pageName.' | '.$seo[$locale]['name'];

        return response()->view('site', [
            'assets' => $assets,
            'assetBase' => $assetBase,
            'canonical' => $canonical,
            'description' => ($detail['description'] ?? null) ?: $seo[$locale]['description'],
            'heroImage' => $heroImage,
            'initialData' => $initialData,
            'isIndexable' => $known && ! $isDashboard,
            'locale' => $locale,
            'page' => $page,
            'seo' => $seo,
            'siteUrl' => $base,
            'title' => $title,
        ], $unavailable ? 503 : ($known ? 200 : 404));
    }

    public function sitemap(): Response
    {
        $base = rtrim((string) config('app.url'), '/');
        $seo = $this->seo();
        $urls = [];
        foreach ($seo as $locale => $content) {
            $prefix = $base.($locale === 'en' ? '' : '/'.$locale);
            foreach (array_keys($content['pages']) as $page) {
                $urls[] = $prefix.($page === '' ? ($locale === 'en' ? '/' : '') : '/'.$page);
            }
            foreach ([
                'blog' => BlogPost::query()->publiclyEligible($locale)->whereNotNull('slug')->pluck('slug'),
                'jobs' => Vacancy::query()->publiclyEligible($locale)->whereNotNull('slug')->pluck('slug'),
                'services' => Service::query()->where('is_active', true)->whereNotNull('slug')->whereHas('translations', fn ($query) => $query->where('locale', $locale)->whereNotNull('title')->where('title', '!=', ''))->pluck('slug'),
            ] as $section => $slugs) {
                foreach ($slugs as $slug) {
                    $urls[] = $prefix.'/'.$section.'/'.rawurlencode($slug);
                }
            }
            foreach ([
                'study-abroad' => StudyCountry::query()->whereNotNull('slug')->get(['slug', 'translations']),
                'scholarships' => Scholarship::query()->where('status', 'published')->whereNotNull('slug')->get(['slug', 'translations']),
            ] as $section => $items) {
                foreach ($items as $item) {
                    if (! empty($item->translations[$locale]['title'])) {
                        $urls[] = $prefix.'/'.$section.'/'.rawurlencode($item->slug);
                    }
                }
            }
        }

        return response()->view('sitemap', ['urls' => $urls])->header('Content-Type', 'application/xml; charset=UTF-8');
    }

    private function seo(): array
    {
        return json_decode((string) file_get_contents(resource_path('site-seo.json')), true, 512, JSON_THROW_ON_ERROR);
    }

    /** @return array{title: string, description: ?string}|null */
    private function detail(string $section, string $slug, string $locale): ?array
    {
        if ($section === 'blog') {
            $item = BlogPost::query()->publiclyEligible($locale)->where('slug', $slug)->with(['translations' => fn ($query) => $query->where('locale', $locale)])->first();
            $translation = $item?->translations->first();

            return $translation ? ['title' => $translation->title, 'description' => BlogText::excerpt($translation->body, 160)] : null;
        }
        if ($section === 'jobs') {
            $item = Vacancy::query()->publiclyEligible($locale)->where('slug', $slug)->with(['translations' => fn ($query) => $query->where('locale', $locale)])->first();
            $translation = $item?->translations->first();

            return $translation ? ['title' => $translation->title, 'description' => Str::limit(trim(strip_tags($translation->summary)), 160)] : null;
        }
        if ($section === 'services') {
            $item = Service::query()->where('is_active', true)->where(function ($query) use ($slug): void {
                $query->where('slug', $slug);
                if (ctype_digit($slug)) {
                    $query->orWhere('id', $slug);
                }
            })->with(['translations' => fn ($query) => $query->where('locale', $locale)])->first();
            $translation = $item?->translations->first();

            return $item ? ['title' => $translation?->title ?? '', 'description' => Str::limit(trim(strip_tags($translation?->description ?? '')), 160)] : null;
        }
        $item = $section === 'study-abroad'
            ? StudyCountry::query()->where(function ($query) use ($slug): void {
                $query->where('slug', $slug);
                if (preg_match('/^[a-z]{2}$/i', $slug)) {
                    $query->orWhere('country_code', strtoupper($slug));
                }
            })->first()
            : Scholarship::query()->where('status', 'published')->where('slug', $slug)->first();
        if (! $item) {
            return null;
        }
        $translations = $section === 'study-abroad' ? StudyCountryContent::upgrade($item->translations ?? []) : ($item->translations ?? []);
        $translation = $translations[$locale] ?? [];
        if ($section === 'scholarships') {
            $translation = array_merge($translations['en'] ?? [], array_filter($translation));
        }

        $description = $translation['short_description'] ?? $translation['summary'] ?? '';

        return ['title' => $translation['title'] ?? '', 'description' => Str::limit(trim(strip_tags($description)), 160)];
    }

    private function assets(): array
    {
        $path = public_path('site/.vite/manifest.json');
        if (! is_file($path)) {
            abort_if(app()->environment('production'), 503, 'Frontend build is missing.');
            $dev = rtrim((string) (config('app.frontend_url') ?: 'http://localhost:5173'), '/');

            return ['dev' => $dev, 'script' => $dev.'/src/main.jsx', 'styles' => []];
        }
        $manifest = json_decode((string) file_get_contents($path), true, 512, JSON_THROW_ON_ERROR);
        $entry = $manifest['index.html'];

        return [
            'dev' => null,
            'script' => asset('site/'.$entry['file']),
            'styles' => array_map(fn (string $file): string => asset('site/'.$file), $entry['css'] ?? []),
        ];
    }
}
