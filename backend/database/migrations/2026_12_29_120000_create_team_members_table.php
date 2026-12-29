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
        Schema::create('team_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('media_id')->constrained('media_items')->restrictOnDelete();
            $table->unsignedInteger('position')->index();
            $table->json('translations');
            $table->string('twitter', 2048)->nullable();
            $table->string('tiktok', 2048)->nullable();
            $table->string('linkedin', 2048)->nullable();
            $table->string('email', 254)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('team_members');
    }
};
