<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('study_countries', function (Blueprint $table): void {
            $table->unsignedBigInteger('media_id')->nullable()->change();
        });
    }

    public function down(): void
    {
        if (DB::table('study_countries')->whereNull('media_id')->exists()) {
            throw new RuntimeException('Assign an image to each study country before rolling back.');
        }
        Schema::table('study_countries', function (Blueprint $table): void {
            $table->unsignedBigInteger('media_id')->nullable(false)->change();
        });
    }
};
