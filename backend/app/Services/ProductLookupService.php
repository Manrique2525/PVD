<?php

namespace App\Services;

use App\Models\Product;
use App\Models\ProductBarcode;
use Illuminate\Database\Eloquent\Builder;

class ProductLookupService
{
    public function lookupByBarcode(string $code): ?Product
    {
        return Product::whereHas('barcodes', function (Builder $query) use ($code) {
            $query->where('code', $code);
        })
        ->with(['category', 'brand', 'unit', 'barcodes'])
        ->active()
        ->first();
    }

    public function lookupBySku(string $sku): ?Product
    {
        return Product::where('sku', $sku)
            ->with(['category', 'brand', 'unit', 'barcodes'])
            ->active()
            ->first();
    }

    public function search(?string $query, ?int $categoryId = null, ?int $brandId = null, ?bool $isActive = true, ?bool $lowStock = false): Builder
    {
        $builder = Product::with(['category', 'brand', 'unit', 'barcodes']);

        if ($query) {
            $builder->search($query);
        }

        if ($categoryId) {
            $builder->where('category_id', $categoryId);
        }

        if ($brandId) {
            $builder->where('brand_id', $brandId);
        }

        if ($isActive !== null) {
            $builder->where('is_active', $isActive);
        }

        if ($lowStock) {
            $builder->lowStock();
        }

        return $builder;
    }
}
