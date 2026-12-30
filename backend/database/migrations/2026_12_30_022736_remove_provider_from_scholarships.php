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
        Schema::table('scholarships', function (Blueprint $table) {
            DB::table('scholarships')->orderBy('id')->chunkById(100, function ($items): void {
                foreach ($items as $item) {
                    $translations = json_decode($item->translations, true, 512, JSON_THROW_ON_ERROR);
                    if (! is_array($translations)) {
                        continue;
                    }
                    foreach ($translations as &$entry) {
                        if (is_array($entry)) {
                            unset($entry['provider']);
                        }
                    }
                    unset($entry);
                    DB::table('scholarships')->where('id', $item->id)->update(['translations' => json_encode($translations, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)]);
                }
            });
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('scholarships', function (Blueprint $table) {
            // The removed provider values cannot be reconstructed.
        });
    }
};
