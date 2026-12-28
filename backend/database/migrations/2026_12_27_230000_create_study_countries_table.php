<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('study_countries', function (Blueprint $table): void {
            $table->id();
            $table->string('country_code', 2)->unique();
            $table->json('translations');
            $table->foreignId('media_id')->constrained('media_items')->restrictOnDelete();
            $table->unsignedInteger('position');
            $table->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('study_countries'); }
};
