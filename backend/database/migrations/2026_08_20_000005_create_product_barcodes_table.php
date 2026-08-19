<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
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

            $table->unique(['code', 'product_id']);
            $table->index('product_id');
            $table->index('code');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_barcodes');
    }
};
