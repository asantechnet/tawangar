<?php

namespace Tests\Feature;

use App\Models\BlogPost;
use App\Models\HomeHeroSetting;
use App\Models\MediaItem;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SiteEntryTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_each_localized_home_serves_hero_data_and_preloads_the_same_image(): void
    {
        config()->set('app.url', 'https://tawangar.com');
        Storage::fake('public');
        Storage::disk('public')->put('media/hero.jpg', 'image');
        $media = MediaItem::query()->create(['path' => 'media/hero.jpg', 'original_name' => 'hero.jpg', 'mime_type' => 'image/jpeg', 'file_size' => 5]);
        $translations = json_decode(file_get_contents(resource_path('home-hero-defaults.json')), true);
        HomeHeroSetting::query()->create(['site_key' => 'site', 'translations' => $translations, 'media_id' => $media->id, 'use_initial_image' => false]);

        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            $path = $locale === 'en' ? '/' : '/'.$locale;
            $canonical = 'https://tawangar.com'.$path;
            $this->get($path)->assertOk()
                ->assertSee('<html lang="'.$locale.'" dir="'.(in_array($locale, ['fa', 'ps']) ? 'rtl' : 'ltr').'">', false)
                ->assertSee('rel="canonical" href="'.$canonical.'"', false)
                ->assertSee('rel="preload" as="image" href="/storage/media/hero.jpg" fetchpriority="high"', false)
                ->assertSee('window.__INITIAL_DATA__', false)
                ->assertViewHas('initialData', fn ($data) => $data['hero']['images'][0] === '/storage/media/hero.jpg' && isset($data['branding']['primary_color']));
        }
    }

    public function test_sitemap_and_detail_metadata_include_only_public_content_in_available_languages(): void
    {
        config()->set('app.url', 'https://tawangar.com');
        $post = BlogPost::create(['slug' => 'study-guide', 'status' => 'published', 'published_at' => '2020-01-01']);
        $post->translations()->create(['locale' => 'en', 'title' => 'Study guide', 'body' => ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A guide to studying abroad.']]]]], 'reading_minutes' => 1]);
        BlogPost::create(['slug' => 'draft-guide', 'status' => 'draft', 'published_at' => '2020-01-01']);

        $this->get('/sitemap.xml')->assertOk()->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
            ->assertSee('https://tawangar.com/blog/study-guide', false)
            ->assertDontSee('https://tawangar.com/fa/blog/study-guide', false)
            ->assertDontSee('draft-guide', false)
            ->assertSee('https://tawangar.com/fa', false);
        $this->get('/blog/study-guide')->assertOk()->assertSee('<title>Study guide | Tawangar Educational Consultancy</title>', false);
        $this->get('/blog/draft-guide')->assertNotFound();
        $this->get('/dashboard')->assertOk()->assertSee('content="noindex, nofollow"', false);
        $this->get('/not-a-real-page')->assertNotFound();
    }
}
