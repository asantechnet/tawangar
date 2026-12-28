<?php

namespace Database\Seeders;

use App\Models\Service;
use App\ServiceSlug;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TawangarServicesSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function (): void {
            if (DB::table('service_initializations')->insertOrIgnore(['name' => 'tawangar-services-v1']) === 0) {
                return;
            }
            $items = json_decode(file_get_contents(database_path('seeders/data/tawangar-services.json')), true, 512, JSON_THROW_ON_ERROR);
            foreach ($items as $item) {
                $slug = ServiceSlug::make($item['translations']['en']['title'], fn ($candidate) => Service::query()->where('slug', $candidate)->exists());
                $service = Service::query()->create(['icon' => $item['icon'], 'slug' => $slug]);
                foreach ($item['translations'] as $locale => $translation) {
                    $service->translations()->create(['locale' => $locale, ...$translation]);
                }
            }
        });
    }
}
