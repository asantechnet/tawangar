<?php

namespace Database\Seeders;

use App\Models\BannerSetting;
use Illuminate\Database\Seeder;

class BannerContentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $defaults = [
            'en' => ['title' => 'Which Country Is Best For You?', 'description' => 'Explore study destinations with Tawangar. We guide you through choosing a program, applying for admission and preparing for your visa.'],
            'fa' => ['title' => 'کدام کشور برای شما مناسب‌تر است؟', 'description' => 'با توانگر مقصد تحصیلی خود را پیدا کنید. ما در انتخاب رشته، درخواست پذیرش و آمادگی برای ویزا شما را راهنمایی می‌کنیم.'],
            'ps' => ['title' => 'کوم هېواد ستاسو لپاره غوره دی؟', 'description' => 'له توانګر سره د زده کړو مناسب هېواد ومومئ. موږ د رشتې په ټاکلو، د داخلې په غوښتنه او ویزې ته په چمتووالي کې لارښوونه کوو.'],
            'tr' => ['title' => 'Sizin İçin En Uygun Ülke Hangisi?', 'description' => 'Tawangar ile eğitim ülkelerini keşfedin. Program seçimi, kabul başvurusu ve vize hazırlığında size rehberlik ediyoruz.'],
            'de' => ['title' => 'Welches Land passt am besten zu Ihnen?', 'description' => 'Entdecken Sie Studienländer mit Tawangar. Wir beraten Sie bei Studienwahl, Zulassungsbewerbung und Vorbereitung auf das Visum.'],
        ];

        $setting = BannerSetting::query()->firstOrNew(['site_key' => 'site']);
        $translations = $setting->translations ?? [];
        foreach ($defaults as $locale => $content) {
            $current = $translations[$locale] ?? [];
            foreach ($content as $field => $value) {
                if (empty($current[$field]) || ($field === 'description' && str_starts_with($current[$field], 'Lorem ipsum'))) {
                    $current[$field] = $value;
                }
            }
            $translations[$locale] = $current;
        }
        $setting->translations = $translations;
        $setting->save();
    }
}
