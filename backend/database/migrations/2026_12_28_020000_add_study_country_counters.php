<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('study_countries', function (Blueprint $table) {
            foreach (['students_in_process', 'visas_approved', 'admissions', 'partner_universities'] as $field) $table->unsignedInteger($field)->nullable();
        });
    }
    public function down(): void
    {
        Schema::table('study_countries', fn (Blueprint $table) => $table->dropColumn(['students_in_process', 'visas_approved', 'admissions', 'partner_universities']));
    }
};
