<?php

use App\StudyCountrySlug;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('study_countries', fn (Blueprint $table) => $table->string('slug', 120)->nullable()->unique());
        $used = [];
        foreach (DB::table('study_countries')->orderBy('id')->get(['id', 'country_code', 'translations']) as $country) {
            $translations = json_decode($country->translations, true) ?: [];
            $slug = StudyCountrySlug::make($translations['en']['title'] ?? '', $country->country_code, fn ($candidate) => isset($used[$candidate]));
            $used[$slug] = true;
            DB::table('study_countries')->where('id', $country->id)->update(['slug' => $slug]);
        }
    }
    public function down(): void
    {
        Schema::table('study_countries', function (Blueprint $table) { $table->dropUnique(['slug']); $table->dropColumn('slug'); });
    }
};
