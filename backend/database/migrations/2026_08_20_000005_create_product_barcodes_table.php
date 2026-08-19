<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_barcodes', function (Blueprint $table) {
            $table->id();
            $table->uuid('product_id')->constrained()->cascadeOnDelete();
            $table->string('code', 50);
            $table->string('type', 20)->default('UNKNOWN');
            $table->boolean('is_primary')->default(true);
            $table->timestamps();

            $table->unique('code');
            $table->index('product_id');
        });

        // Partial unique index: one primary barcode per product
        DB::statement('CREATE UNIQUE INDEX idx_barcodes_primary_per_product ON product_barcodes (product_id) WHERE is_primary = true');
    }

    public function down(): void
    {
        Schema::dropIfExists('product_barcodes');
    }
};
