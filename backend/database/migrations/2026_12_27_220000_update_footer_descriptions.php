<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $old = [
            'en' => 'We guide Afghan students through study abroad, from choosing a program and preparing documents to university applications, visa support and pre-departure guidance.',
            'fa' => 'دانشجویان افغان را در مسیر تحصیل خارج، از انتخاب رشته و آماده‌سازی اسناد تا درخواست پذیرش، مراحل ویزا و آمادگی سفر راهنمایی می‌کنیم.',
            'ps' => 'افغان زده‌کوونکو ته د بهرنیو زده‌کړو په لاره کې، د رشتې له ټاکلو او اسنادو چمتو کولو تر داخلې، ویزې او سفر پورې لارښوونه کوو.',
            'tr' => 'Afgan öğrencilere program seçiminden belge hazırlığına, üniversite başvurusundan vize ve yolculuk hazırlığına kadar yurt dışı eğitim sürecinde rehberlik ediyoruz.',
            'de' => 'Wir begleiten afghanische Studierende beim Auslandsstudium: von der Programmwahl und Bewerbung bis zur Vorbereitung von Visum und Reise.',
        ];
        $new = [
            'en' => 'We guide Afghan students towards international education, from choosing a country and program to preparing documents, applying to universities, obtaining visas and planning their journey.',
            'fa' => 'دانشجویان افغان را برای تحصیل در خارج، از انتخاب کشور، رشته و دانشگاه تا آماده‌سازی اسناد، درخواست پذیرش، مراحل ویزا و آمادگی سفر، گام‌به‌گام راهنمایی می‌کنیم.',
            'ps' => 'افغان زده‌کوونکو ته د بهرنیو زده‌کړو لپاره د هېواد، رشتې او پوهنتون له ټاکلو تر اسنادو، داخلې غوښتنلیک، ویزې او سفر چمتووالي پورې ګام پر ګام لارښوونه کوو.',
            'tr' => 'Afgan öğrencileri yurt dışı eğitim yolculuğunda ülke ve program seçiminden belge hazırlığı, üniversite başvurusu, vize işlemleri ve seyahat hazırlığına kadar destekliyoruz.',
            'de' => 'Wir begleiten afghanische Studierende beim Auslandsstudium: von der Länder- und Programmwahl über Unterlagen und Hochschulbewerbung bis zur Vorbereitung von Visum und Reise.',
        ];
        $setting = DB::table('footer_settings')->where('site_key', 'site')->first();
        if (! $setting) return;
        $translations = json_decode($setting->translations, true);
        if (! is_array($translations)) return;
        $changed = false;
        foreach ($old as $locale => $description) {
            if (($translations[$locale]['description'] ?? null) === $description) {
                $translations[$locale]['description'] = $new[$locale];
                $changed = true;
            }
        }
        if ($changed) DB::table('footer_settings')->where('id', $setting->id)->update(['translations' => json_encode($translations, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
    }

    public function down(): void
    {
        // Preserve editable content when rolling back.
    }
};
