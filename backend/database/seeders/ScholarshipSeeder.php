<?php

namespace Database\Seeders;

use App\Models\Scholarship;
use Illuminate\Database\Seeder;

class ScholarshipSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $titles = [
            ['Global learning award', 'بورسیه آموزش جهانی', 'د نړیوالې زده کړې بورس', 'Küresel eğitim bursu', 'Globales Bildungsstipendium'],
            ['Research excellence award', 'بورسیه پژوهشی', 'د څېړنې بورس', 'Araştırma başarı bursu', 'Forschungsstipendium'],
            ['Future leaders award', 'بورسیه رهبران آینده', 'د راتلونکو مشرانو بورس', 'Geleceğin liderleri bursu', 'Stipendium für Führungskräfte'],
            ['Community impact award', 'بورسیه تأثیر اجتماعی', 'د ټولنیز اغېز بورس', 'Toplumsal etki bursu', 'Stipendium für gesellschaftliches Engagement'],
            ['Science and innovation award', 'بورسیه علم و نوآوری', 'د ساینس او نوښت بورس', 'Bilim ve yenilik bursu', 'Wissenschafts- und Innovationsstipendium'],
            ['International study award', 'بورسیه تحصیل بین‌المللی', 'د نړیوالو زده کړو بورس', 'Uluslararası eğitim bursu', 'Internationales Studienstipendium'],
        ];
        $notes = [
            'en' => ['Sample', 'This example is for design preview only. It is not a real scholarship.'],
            'fa' => ['نمونه', 'این مورد تنها برای نمایش طراحی است و بورسیه واقعی نیست.'],
            'ps' => ['بېلګه', 'دا یوازې د ډیزاین د ښودلو بېلګه ده او رښتینی بورس نه دی.'],
            'tr' => ['Örnek', 'Bu kayıt yalnızca tasarım ön izlemesidir; gerçek bir burs değildir.'],
            'de' => ['Beispiel', 'Dieser Eintrag dient nur der Vorschau und ist kein echtes Stipendium.'],
        ];
        $countries = ['TR', 'DE', 'GB', 'US', 'CA', 'AU'];
        $degrees = ['bachelor', 'master', 'doctorate', 'bachelor', 'master', 'doctorate'];
        $funding = ['full', 'partial', 'tuition', 'full', 'partial', 'tuition'];
        $fields = [
            ['Education', 'آموزش', 'زده کړه', 'Eğitim', 'Bildung'],
            ['Research', 'پژوهش', 'څېړنه', 'Araştırma', 'Forschung'],
            ['Leadership', 'رهبری', 'مشرۍ', 'Liderlik', 'Führung'],
            ['Social sciences', 'علوم اجتماعی', 'ټولنیز علوم', 'Sosyal bilimler', 'Sozialwissenschaften'],
            ['Science and technology', 'علم و فناوری', 'ساینس او ټکنالوژي', 'Bilim ve teknoloji', 'Wissenschaft und Technik'],
            ['International studies', 'مطالعات بین‌المللی', 'نړیوالې زده کړې', 'Uluslararası çalışmalar', 'Internationale Studien'],
        ];
        foreach ($titles as $index => $row) {
            $translations = [];
            foreach (array_keys($notes) as $number => $locale) {
                [$sample, $summary] = $notes[$locale];
                $translations[$locale] = ['title' => $sample.': '.$row[$number], 'field' => $fields[$index][$number], 'summary' => $summary, 'overview' => ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $summary]]]]]];
            }
            $item = Scholarship::query()->firstOrCreate(['slug' => 'sample-scholarship-'.($index + 1)], ['status' => 'published', 'country' => $countries[$index], 'degree' => $degrees[$index], 'funding' => $funding[$index], 'deadline' => now('Asia/Kabul')->addDays(20 + $index * 15)->toDateString(), 'translations' => $translations]);
            $existing = $item->translations;
            $changed = false;
            foreach ($existing as $locale => &$entry) {
                $number = array_search($locale, array_keys($notes), true);
                if ($number !== false && empty($entry['field'])) {
                    $entry['field'] = $fields[$index][$number];
                    $changed = true;
                }
                if (isset($entry['overview']) && is_string($entry['overview']) && $entry['overview'] !== '') {
                    $entry['overview'] = ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $entry['overview']]]]]];
                    $changed = true;
                }
            }
            unset($entry);
            if ($changed) {
                $item->update(['translations' => $existing]);
            }
        }
    }
}
