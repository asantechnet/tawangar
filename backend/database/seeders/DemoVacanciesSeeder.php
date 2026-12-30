<?php

namespace Database\Seeders;

use App\Models\Vacancy;
use Illuminate\Database\Seeder;

class DemoVacanciesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $names = [
            ['Admissions adviser', 'مشاور پذیرش', 'د شمولیت سلاکار', 'Kabul danışmanı', 'Studienzulassungsberater'],
            ['Student services coordinator', 'هماهنگ‌کننده خدمات محصلان', 'د زده کوونکو د خدمتونو همغږی کوونکی', 'Öğrenci hizmetleri koordinatörü', 'Koordinator für Studierendenservice'],
            ['Communications assistant', 'دستیار ارتباطات', 'د اړیکو مرستیال', 'İletişim asistanı', 'Kommunikationsassistenz'],
        ];
        $text = [
            'en' => ['Sample', 'This is a fictional example for design preview, not a real vacancy.', 'Example team', 'Example contract', 'Example location'],
            'fa' => ['نمونه', 'این فرصت فرضی تنها برای نمایش طراحی است و استخدام واقعی نیست.', 'بخش نمونه', 'قرارداد نمونه', 'موقعیت نمونه'],
            'ps' => ['بېلګه', 'دا تشه د ډیزاین ښودلو لپاره فرضي ده او رښتینې دنده نه ده.', 'بېلګه څانګه', 'بېلګه قرارداد', 'بېلګه ځای'],
            'tr' => ['Örnek', 'Bu ilan yalnızca tasarım ön izlemesi için hazırlanmıştır; gerçek bir iş değildir.', 'Örnek ekip', 'Örnek sözleşme', 'Örnek konum'],
            'de' => ['Beispiel', 'Diese fiktive Stelle dient nur der Vorschau und ist kein echtes Stellenangebot.', 'Beispielteam', 'Beispielvertrag', 'Beispielort'],
        ];
        foreach ($names as $index => $row) {
            $slug = 'sample-vacancy-'.($index + 1);
            if (Vacancy::query()->where('slug', $slug)->exists()) {
                continue;
            }
            $job = Vacancy::query()->create(['slug' => $slug, 'status' => 'published', 'closing_date' => now('Asia/Kabul')->addDays($index === 2 ? -10 : 30 + $index * 20)->toDateString()]);
            foreach (array_keys($text) as $number => $locale) {
                [$sample, $summary, $department, $employmentType, $location] = $text[$locale];
                $job->translations()->create(['locale' => $locale, 'title' => $sample.': '.$row[$number], 'summary' => $summary, 'department' => $department, 'employment_type' => $employmentType, 'location' => $location, 'description' => ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $summary]]]]]]);
            }
        }
    }
}
