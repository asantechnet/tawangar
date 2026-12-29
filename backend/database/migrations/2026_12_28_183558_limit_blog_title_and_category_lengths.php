<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        foreach (['blog_post_translations' => 'title', 'blog_category_translations' => 'name'] as $table => $column) {
            foreach (DB::table($table)->whereNotNull($column)->pluck($column) as $value) {
                if (mb_strlen($value) > 100) {
                    throw new RuntimeException('Existing media titles or category names exceed 100 characters; shorten them before running this migration.');
                }
            }
        }
        Schema::table('blog_post_translations', fn (Blueprint $table) => $table->string('title', 100)->nullable()->change());
        Schema::table('blog_category_translations', fn (Blueprint $table) => $table->string('name', 100)->change());
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('blog_post_translations', fn (Blueprint $table) => $table->string('title', 255)->nullable()->change());
        Schema::table('blog_category_translations', fn (Blueprint $table) => $table->string('name', 255)->change());
    }
};
