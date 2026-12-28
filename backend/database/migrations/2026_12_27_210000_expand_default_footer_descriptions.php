<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $previous = [
            'en' => 'We guide Afghan students with expert consulting, admissions support, and study abroad preparation.',
            'fa' => 'دانشجویان افغان را با مشاوره تخصصی، پشتیبانی پذیرش و آمادگی تحصیل در خارج راهنمایی می‌کنیم.',
            'ps' => 'افغان زده‌کوونکو ته د مسلکي مشورې، داخلې او بهرنیو زده‌کړو په چمتووالي کې لارښوونه کوو.',
            'tr' => 'Afgan öğrencilere danışmanlık, kabul ve yurt dışı eğitim hazırlığında rehberlik ediyoruz.',
            'de' => 'Wir begleiten afghanische Studierende bei Beratung, Zulassung und Auslandsstudium.',
        ];
        $expanded = [
            'en' => 'We guide Afghan students through study abroad, from choosing a program and preparing documents to university applications, visa support and pre-departure guidance.',
            'fa' => 'دانشجویان افغان را در مسیر تحصیل خارج، از انتخاب رشته و آماده‌سازی اسناد تا درخواست پذیرش، مراحل ویزا و آمادگی سفر راهنمایی می‌کنیم.',
            'ps' => 'افغان زده‌کوونکو ته د بهرنیو زده‌کړو په لاره کې، د رشتې له ټاکلو او اسنادو چمتو کولو تر داخلې، ویزې او سفر پورې لارښوونه کوو.',
            'tr' => 'Afgan öğrencilere program seçiminden belge hazırlığına, üniversite başvurusundan vize ve yolculuk hazırlığına kadar yurt dışı eğitim sürecinde rehberlik ediyoruz.',
            'de' => 'Wir begleiten afghanische Studierende beim Auslandsstudium: von der Programmwahl und Bewerbung bis zur Vorbereitung von Visum und Reise.',
        ];

        $setting = DB::table('footer_settings')->where('site_key', 'site')->first();
        if (! $setting) return;
        $translations = json_decode($setting->translations, true);
        if (! is_array($translations)) return;
        $changed = false;
        foreach ($previous as $locale => $old) {
            if (($translations[$locale]['description'] ?? null) === $old) {
                $translations[$locale]['description'] = $expanded[$locale];
                $changed = true;
            }
        }
        if ($changed) {
            DB::table('footer_settings')->where('id', $setting->id)->update(['translations' => json_encode($translations, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
        }
    }

    public function down(): void
    {
        // Preserve editable content when rolling back.
    }
};
