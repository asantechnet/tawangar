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
        Schema::create('scholarships', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('status')->default('draft');
            $table->foreignId('media_id')->nullable()->constrained('media_items')->restrictOnDelete();
            $table->string('country', 100)->nullable();
            $table->string('degree', 100)->nullable();
            $table->string('funding', 100)->nullable();
            $table->date('deadline')->nullable();
            $table->boolean('featured')->default(false);
            $table->string('official_url', 2048)->nullable();
            $table->json('translations');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('scholarships');
    }
};
