<?php

namespace Database\Seeders;

use App\Models\AboutSetting;
use Illuminate\Database\Seeder;

class HomeAboutParagraphSeeder extends Seeder
{
    public function run(): void
    {
        $paragraphs = json_decode(file_get_contents(database_path('seeders/data/home-about-paragraphs.json')), true, 512, JSON_THROW_ON_ERROR);
        $setting = AboutSetting::query()->where('site_key', 'site')->firstOrFail();
        $translations = $setting->translations ?? [];
        foreach ($paragraphs as $locale => $paragraph) $translations[$locale]['home']['paragraph'] = $paragraph;
        $setting->translations = $translations;
        $setting->save();
    }
}
