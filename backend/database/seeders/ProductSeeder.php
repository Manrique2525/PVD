<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductBarcode;
use App\Models\Unit;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $categories = Category::all()->keyBy('name');
        $brands = Brand::all()->keyBy('name');

        $products = [
            [
                'sku' => '000001',
                'name' => 'Coca-Cola 600ml',
                'description' => 'Refresco Coca-Cola botella de 600ml',
                'purchase_price' => 8.50,
                'sale_price' => 15.00,
                'stock' => 48,
                'min_stock' => 12,
                'is_active' => true,
                'category' => 'Bebidas',
                'brand' => 'Coca-Cola',
                'unit' => 'pza',
                'barcodes' => [['code' => '7501020526013', 'type' => 'EAN-13', 'is_primary' => true]],
            ],
            [
                'sku' => '000002',
                'name' => 'Sabritas Original 45g',
                'description' => 'Papas fritas sabor original',
                'purchase_price' => 9.00,
                'sale_price' => 16.00,
                'stock' => 36,
                'min_stock' => 10,
                'is_active' => true,
                'category' => 'Botanas',
                'brand' => 'Sabritas',
                'unit' => 'pza',
                'barcodes' => [['code' => '7501064601118', 'type' => 'EAN-13', 'is_primary' => true]],
            ],
            [
                'sku' => '000003',
                'name' => 'Pan Bimbo Blanco Grande',
                'description' => 'Pan de caja blanco Bimbo grande',
                'purchase_price' => 38.00,
                'sale_price' => 52.00,
                'stock' => 10,
                'min_stock' => 4,
                'is_active' => true,
                'category' => 'Pan',
                'brand' => 'Bimbo',
                'unit' => 'pza',
                'barcodes' => [['code' => '7501001100113', 'type' => 'EAN-13', 'is_primary' => true]],
            ],
            [
                'sku' => '000004',
                'name' => 'Leche Lala Entera 1L',
                'description' => 'Leche entera pasteurizada 1 litro',
                'purchase_price' => 21.00,
                'sale_price' => 28.00,
                'stock' => 24,
                'min_stock' => 8,
                'is_active' => true,
                'category' => 'Lácteos',
                'brand' => 'Lala',
                'unit' => 'pza',
                'barcodes' => [['code' => '7501070301016', 'type' => 'EAN-13', 'is_primary' => true]],
            ],
            [
                'sku' => '000005',
                'name' => 'Jabón de Barra Zote 200g',
                'description' => 'Jabón de pastillero Zote rosa',
                'purchase_price' => 18.00,
                'sale_price' => 27.00,
                'stock' => 20,
                'min_stock' => 6,
                'is_active' => true,
                'category' => 'Limpieza',
                'brand' => 'Botalón',
                'unit' => 'pza',
                'barcodes' => [['code' => '7501000486012', 'type' => 'EAN-13', 'is_primary' => true]],
            ],
            [
                'sku' => '000006',
                'name' => 'Frijol Negro Mayordomo 1kg',
                'description' => 'Frijol negro grano entero 1 kilogramo',
                'purchase_price' => 32.00,
                'sale_price' => 45.00,
                'stock' => 15,
                'min_stock' => 5,
                'is_active' => true,
                'category' => 'Abarrotes',
                'brand' => null,
                'unit' => 'kg',
                'barcodes' => [['code' => '7501000511110', 'type' => 'EAN-13', 'is_primary' => true]],
            ],
            [
                'sku' => '000007',
                'name' => 'Agua Bonafont 1L',
                'description' => 'Agua purificada Bonafont 1 litro',
                'purchase_price' => 5.00,
                'sale_price' => 10.00,
                'stock' => 60,
                'min_stock' => 20,
                'is_active' => true,
                'category' => 'Bebidas',
                'brand' => 'Coca-Cola',
                'unit' => 'pza',
                'barcodes' => [['code' => '7501070710013', 'type' => 'EAN-13', 'is_primary' => true]],
            ],
            [
                'sku' => '000008',
                'name' => 'Atún Dolores 140g',
                'description' => 'Atún en agua Dolores 140g',
                'purchase_price' => 18.00,
                'sale_price' => 25.00,
                'stock' => 30,
                'min_stock' => 10,
                'is_active' => true,
                'category' => 'Enlatados',
                'brand' => null,
                'unit' => 'pza',
                'barcodes' => [['code' => '7501007201117', 'type' => 'EAN-13', 'is_primary' => true]],
            ],
        ];

        foreach ($products as $productData) {
            $barcodes = $productData['barcodes'];
            unset($productData['barcodes']);

            $productData['category_id'] = $categories[$productData['category']]->id;
            $productData['brand_id'] = $brands[$productData['brand']]->id ?? null;
            $productData['unit_id'] = Unit::where('short_name', $productData['unit'])->first()->id;

            unset($productData['category']);
            unset($productData['brand']);
            unset($productData['unit']);

            $existing = Product::where('sku', $productData['sku'])->first();

            if ($existing) {
                $existing->update($productData);
                $product = $existing;
            } else {
                $product = Product::create($productData);
            }

            foreach ($barcodes as $barcode) {
                $existingBarcode = ProductBarcode::where('code', $barcode['code'])
                    ->where('product_id', $product->id)
                    ->first();

                if ($existingBarcode) {
                    $existingBarcode->update([
                        'type' => $barcode['type'],
                        'is_primary' => $barcode['is_primary'] ?? false,
                    ]);
                } else {
                    ProductBarcode::create([
                        'product_id' => $product->id,
                        'code' => $barcode['code'],
                        'type' => $barcode['type'],
                        'is_primary' => $barcode['is_primary'] ?? false,
                    ]);
                }
            }
        }
    }
}
