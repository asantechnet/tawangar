<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $labels = [
            'en' => ['Eligibility', 'Benefits', 'Required documents'],
            'fa' => ['شرایط', 'مزایا', 'مدارک مورد نیاز'],
            'ps' => ['شرایط', 'ګټې', 'اړین اسناد'],
            'tr' => ['Koşullar', 'Avantajlar', 'Gerekli belgeler'],
            'de' => ['Voraussetzungen', 'Leistungen', 'Erforderliche Unterlagen'],
        ];
        DB::table('scholarships')->orderBy('id')->chunkById(100, function ($items) use ($labels): void {
            foreach ($items as $item) {
                $translations = json_decode($item->translations, true);
                if (! is_array($translations)) {
                    continue;
                }
                foreach ($translations as $locale => &$entry) {
                    if (! is_array($entry)) {
                        continue;
                    }
                    $overview = $entry['overview'] ?? null;
                    if (is_string($overview)) {
                        $overview = ['type' => 'doc', 'content' => $overview === '' ? [] : [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $overview]]]]];
                    }
                    foreach (['eligibility', 'benefits', 'documents'] as $index => $key) {
                        if (! empty($entry[$key]) && is_string($entry[$key])) {
                            $overview ??= ['type' => 'doc', 'content' => []];
                            $overview['content'][] = ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => ($labels[$locale] ?? $labels['en'])[$index]]]];
                            foreach (preg_split('/\R/u', $entry[$key]) as $line) {
                                if (trim($line) !== '') {
                                    $overview['content'][] = ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $line]]];
                                }
                            }
                        }
                        unset($entry[$key]);
                    }
                    if ($overview !== null) {
                        $entry['overview'] = $overview;
                    }
                    unset($entry['image_alt'], $entry['seo_title'], $entry['meta_description']);
                }
                unset($entry);
                DB::table('scholarships')->where('id', $item->id)->update(['translations' => json_encode($translations, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)]);
            }
        });
        Schema::table('scholarships', function (Blueprint $table): void {
            $table->dropColumn('featured');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('scholarships', function (Blueprint $table): void {
            $table->boolean('featured')->default(false);
        });
    }
};
