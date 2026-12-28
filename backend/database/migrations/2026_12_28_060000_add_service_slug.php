<?php

use App\ServiceSlug;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table): void {
            $table->string('slug', 120)->nullable()->unique();
        });
        $used = [];
        foreach (DB::table('services')->orderBy('id')->get(['id']) as $service) {
            $title = DB::table('service_translations')->where('service_id', $service->id)->where('locale', 'en')->value('title') ?? '';
            $slug = ServiceSlug::make($title, fn ($candidate) => isset($used[$candidate]));
            $used[$slug] = true;
            DB::table('services')->where('id', $service->id)->update(['slug' => $slug]);
        }
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table): void {
            $table->dropUnique(['slug']);
            $table->dropColumn('slug');
        });
    }
};
