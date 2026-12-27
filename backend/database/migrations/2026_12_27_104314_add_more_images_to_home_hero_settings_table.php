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
        Schema::table('home_hero_settings', function (Blueprint $table): void {
            $table->foreignId('media_id_2')->nullable()->constrained('media_items')->restrictOnDelete();
            $table->foreignId('media_id_3')->nullable()->constrained('media_items')->restrictOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('home_hero_settings', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('media_id_2');
            $table->dropConstrainedForeignId('media_id_3');
        });
    }
};
