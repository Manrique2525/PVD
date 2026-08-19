<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

class Product extends Model
{
    use HasUuids;

    protected $fillable = [
        'id',
        'category_id',
        'brand_id',
        'unit_id',
        'sku',
        'name',
        'description',
        'purchase_price',
        'sale_price',
        'stock',
        'min_stock',
        'image_path',
        'is_active',
        'is_quick',
    ];

    protected function casts(): array
    {
        return [
            'purchase_price' => 'decimal:2',
            'sale_price' => 'decimal:2',
            'stock' => 'integer',
            'min_stock' => 'integer',
            'is_active' => 'boolean',
            'is_quick' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Product $product) {
            if (empty($product->sku)) {
                $product->sku = self::generateSku();
            }
        });
    }

    public static function generateSku(): string
    {
        return DB::transaction(function () {
            $driver = DB::getDriverName();

            if ($driver === 'pgsql') {
                // PostgreSQL: advisory lock prevents concurrent SKU generation
                // even on empty tables where lockForUpdate would fail
                DB::select('SELECT pg_advisory_xact_lock(1)');
            }
            // SQLite serializes all writes by default, no extra lock needed

            $lastSku = static::max('sku');

            if ($lastSku && is_numeric($lastSku)) {
                $nextNumber = (int) $lastSku + 1;
            } else {
                $nextNumber = 1;
            }

            return str_pad((string) $nextNumber, 6, '0', STR_PAD_LEFT);
        });
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    public function barcodes(): HasMany
    {
        return $this->hasMany(ProductBarcode::class);
    }

    public function getPrimaryBarcodeAttribute(): ?string
    {
        if ($this->relationLoaded('barcodes')) {
            $primary = $this->barcodes->firstWhere('is_primary', true);
            return $primary?->code ?? null;
        }

        $primary = $this->barcodes()->where('is_primary', true)->first();
        return $primary?->code;
    }

    public function getMarginAttribute(): float
    {
        return $this->sale_price - $this->purchase_price;
    }

    public function getMarginPercentAttribute(): float
    {
        if ($this->purchase_price <= 0) {
            return 0;
        }
        return (($this->sale_price - $this->purchase_price) / $this->purchase_price) * 100;
    }

    public function getIsLowStockAttribute(): bool
    {
        return $this->stock <= $this->min_stock;
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeLowStock($query)
    {
        return $query->whereColumn('stock', '<=', 'min_stock');
    }

    public function scopeSearch($query, ?string $search)
    {
        if (!$search) {
            return $query;
        }

        $term = '%' . strtolower($search) . '%';

        return $query->where(function ($q) use ($term) {
            $q->whereRaw('LOWER(name) LIKE ?', [$term])
              ->orWhereRaw('LOWER(sku) LIKE ?', [$term])
              ->orWhereHas('barcodes', function ($bq) use ($term) {
                  $bq->whereRaw('LOWER(code) LIKE ?', [$term]);
              })
              ->orWhereHas('brand', function ($bq) use ($term) {
                  $bq->whereRaw('LOWER(name) LIKE ?', [$term]);
              })
              ->orWhereHas('category', function ($bq) use ($term) {
                  $bq->whereRaw('LOWER(name) LIKE ?', [$term]);
              });
        });
    }
}
