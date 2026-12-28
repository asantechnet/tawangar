<?php

use App\StudyCountryContent;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('study_countries', fn (Blueprint $table) => $table->unsignedSmallInteger('reading_minutes')->default(5));
        DB::table('study_countries')->orderBy('id')->get()->each(function ($row): void {
            $translations = json_decode($row->translations, true);
            if (! is_array($translations)) return;
            DB::table('study_countries')->where('id', $row->id)->update(['translations' => json_encode(StudyCountryContent::upgrade($translations), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
        });
    }

    public function down(): void
    {
        // Keep translated article content intact on rollback.
        Schema::table('study_countries', fn (Blueprint $table) => $table->dropColumn('reading_minutes'));
    }
};
