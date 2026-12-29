<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('about_settings', function (Blueprint $table): void {
            $table->foreignId('intro_media_id')->nullable()->constrained('media_items')->restrictOnDelete();
            $table->json('counters')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('about_settings', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('intro_media_id');
            $table->dropColumn('counters');
        });
    }
};
