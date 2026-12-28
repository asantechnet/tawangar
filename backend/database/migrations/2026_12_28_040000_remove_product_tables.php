<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('product_translations');
        Schema::dropIfExists('products');
        Schema::dropIfExists('product_category_translations');
        Schema::dropIfExists('product_categories');
    }

    public function down(): void
    {
        // Restore the schema only; removed records cannot be recovered by rollback.
        (require database_path('migrations/2026_12_06_100000_create_product_tables.php'))->up();
    }
};
