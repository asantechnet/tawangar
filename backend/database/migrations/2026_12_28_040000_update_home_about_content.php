<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('about_settings')->orderBy('id')->chunkById(100, function ($settings): void {
            foreach ($settings as $setting) {
                $translations = json_decode($setting->translations, true);
                if (! is_array($translations)) continue;
                foreach ($translations as &$sections) {
                    if (! is_array($sections) || ! is_array($sections['home'] ?? null)) continue;
                    $sections['home']['subtitle'] ??= '';
                    unset($sections['home']['benefits']);
                }
                unset($sections);
                DB::table('about_settings')->where('id', $setting->id)->update(['translations' => json_encode($translations, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
            }
        });
    }

    public function down(): void
    {
        // Removed highlight-list data cannot be reconstructed safely.
    }
};
