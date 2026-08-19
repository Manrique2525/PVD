<?php

namespace Tests\Feature\Api;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProductTest extends TestCase
{
    use RefreshDatabase;

    private Category $category;
    private Brand $brand;
    private Unit $unit;

    protected function setUp(): void
    {
        parent::setUp();

        $this->category = Category::create(['name' => 'Test Category']);
        $this->brand = Brand::create(['name' => 'Test Brand']);
        $this->unit = Unit::create(['name' => 'Pieza', 'short_name' => 'pza']);
    }

    public function test_admin_can_list_products(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        Product::create([
            'category_id' => $this->category->id,
            'brand_id' => $this->brand->id,
            'unit_id' => $this->unit->id,
            'sku' => '000001',
            'name' => 'Test Product',
            'sale_price' => 10.00,
            'stock' => 100,
        ]);

        $response = $this->getJson('/api/v1/products');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    ['name' => 'Test Product'],
                ],
            ]);
    }

    public function test_cashier_can_list_products(): void
    {
        $user = User::factory()->create(['role' => 'cashier', 'is_active' => true]);
        Sanctum::actingAs($user);

        Product::create([
            'category_id' => $this->category->id,
            'brand_id' => $this->brand->id,
            'unit_id' => $this->unit->id,
            'sku' => '000001',
            'name' => 'Test Product',
            'sale_price' => 10.00,
            'stock' => 100,
        ]);

        $response = $this->getJson('/api/v1/products');

        $response->assertStatus(200);
    }

    public function test_admin_can_create_product(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/products', [
            'name' => 'New Product',
            'sku' => '000099',
            'category_id' => $this->category->id,
            'brand_id' => $this->brand->id,
            'unit_id' => $this->unit->id,
            'purchase_price' => 5.00,
            'sale_price' => 10.00,
            'stock' => 50,
            'min_stock' => 10,
        ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'message' => 'Producto creado exitosamente.',
            ]);

        $this->assertDatabaseHas('products', ['name' => 'New Product', 'sku' => '000099']);
    }

    public function test_cashier_cannot_create_product(): void
    {
        $user = User::factory()->create(['role' => 'cashier', 'is_active' => true]);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/products', [
            'name' => 'New Product',
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
            'sale_price' => 10.00,
        ]);

        $response->assertStatus(403);
    }

    public function test_admin_can_update_product(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $product = Product::create([
            'category_id' => $this->category->id,
            'brand_id' => $this->brand->id,
            'unit_id' => $this->unit->id,
            'sku' => '000001',
            'name' => 'Original Name',
            'sale_price' => 10.00,
            'stock' => 100,
        ]);

        $response = $this->putJson("/api/v1/products/{$product->id}", [
            'name' => 'Updated Name',
            'sale_price' => 15.00,
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => ['name' => 'Updated Name'],
            ]);
    }

    public function test_admin_can_delete_product(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $product = Product::create([
            'category_id' => $this->category->id,
            'brand_id' => $this->brand->id,
            'unit_id' => $this->unit->id,
            'sku' => '000001',
            'name' => 'To Delete',
            'sale_price' => 10.00,
            'stock' => 100,
        ]);

        $response = $this->deleteJson("/api/v1/products/{$product->id}");

        $response->assertStatus(200);
        $this->assertDatabaseHas('products', ['id' => $product->id, 'is_active' => false]);
    }

    public function test_can_search_products(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        Product::create([
            'category_id' => $this->category->id,
            'brand_id' => $this->brand->id,
            'unit_id' => $this->unit->id,
            'sku' => '000001',
            'name' => 'Coca-Cola 600ml',
            'sale_price' => 15.00,
            'stock' => 48,
        ]);

        Product::create([
            'category_id' => $this->category->id,
            'brand_id' => $this->brand->id,
            'unit_id' => $this->unit->id,
            'sku' => '000002',
            'name' => 'Sabritas Original',
            'sale_price' => 16.00,
            'stock' => 36,
        ]);

        $response = $this->getJson('/api/v1/products?search=Coca');

        $response->assertStatus(200)
            ->assertJsonCount(1, 'data');
    }

    public function test_can_lookup_product_by_barcode(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $product = Product::create([
            'category_id' => $this->category->id,
            'brand_id' => $this->brand->id,
            'unit_id' => $this->unit->id,
            'sku' => '000001',
            'name' => 'Coca-Cola 600ml',
            'sale_price' => 15.00,
            'stock' => 48,
        ]);

        $product->barcodes()->create([
            'code' => '7501020526013',
            'type' => 'EAN-13',
            'is_primary' => true,
        ]);

        $response = $this->getJson('/api/v1/products/barcode/7501020526013');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => ['name' => 'Coca-Cola 600ml'],
            ]);
    }

    public function test_unauthenticated_user_cannot_access_products(): void
    {
        $response = $this->getJson('/api/v1/products');

        $response->assertStatus(401);
    }

    public function test_create_product_requires_name(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/products', [
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
            'sale_price' => 10.00,
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name']);
    }

    public function test_create_product_requires_sale_price(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/products', [
            'name' => 'Test Product',
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['sale_price']);
    }

    public function test_duplicate_barcode_across_products_fails(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $productA = Product::create([
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
            'sku' => '000001',
            'name' => 'Product A',
            'sale_price' => 10.00,
        ]);

        $productA->barcodes()->create([
            'code' => '7501020526013',
            'type' => 'EAN-13',
            'is_primary' => true,
        ]);

        $productB = Product::create([
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
            'sku' => '000002',
            'name' => 'Product B',
            'sale_price' => 15.00,
        ]);

        $response = $this->postJson("/api/v1/products/{$productB->id}/barcodes", [
            'code' => '7501020526013',
            'type' => 'EAN-13',
        ]);

        $response->assertStatus(422)
            ->assertJson([
                'success' => false,
                'message' => 'El código de barras ya está registrado en otro producto.',
            ]);
    }

    public function test_same_product_with_different_barcodes_works(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $product = Product::create([
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
            'sku' => '000001',
            'name' => 'Multi Barcode Product',
            'sale_price' => 10.00,
        ]);

        $responseA = $this->postJson("/api/v1/products/{$product->id}/barcodes", [
            'code' => '7501020526013',
            'type' => 'EAN-13',
            'is_primary' => true,
        ]);

        $responseA->assertStatus(201);

        $responseB = $this->postJson("/api/v1/products/{$product->id}/barcodes", [
            'code' => '7501020526020',
            'type' => 'EAN-13',
            'is_primary' => false,
        ]);

        $responseB->assertStatus(201);

        $this->assertDatabaseHas('product_barcodes', [
            'product_id' => $product->id,
            'code' => '7501020526013',
        ]);
        $this->assertDatabaseHas('product_barcodes', [
            'product_id' => $product->id,
            'code' => '7501020526020',
        ]);
    }

    public function test_two_primary_barcodes_on_same_product_fails(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $product = Product::create([
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
            'sku' => '000001',
            'name' => 'Primary Test Product',
            'sale_price' => 10.00,
        ]);

        $product->barcodes()->create([
            'code' => '7501020526013',
            'type' => 'EAN-13',
            'is_primary' => true,
        ]);

        $response = $this->postJson("/api/v1/products/{$product->id}/barcodes", [
            'code' => '7501020526020',
            'type' => 'EAN-13',
            'is_primary' => true,
        ]);

        $response->assertStatus(422);
    }

    public function test_changing_primary_barcode_works(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $product = Product::create([
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
            'sku' => '000001',
            'name' => 'Primary Switch Product',
            'sale_price' => 10.00,
        ]);

        $barcodeA = $product->barcodes()->create([
            'code' => '7501020526013',
            'type' => 'EAN-13',
            'is_primary' => true,
        ]);

        $barcodeB = $product->barcodes()->create([
            'code' => '7501020526020',
            'type' => 'EAN-13',
            'is_primary' => false,
        ]);

        $barcodeA->update(['is_primary' => false]);
        $barcodeB->update(['is_primary' => true]);

        $this->assertDatabaseHas('product_barcodes', [
            'id' => $barcodeA->id,
            'is_primary' => false,
        ]);
        $this->assertDatabaseHas('product_barcodes', [
            'id' => $barcodeB->id,
            'is_primary' => true,
        ]);
    }

    public function test_sku_auto_generation_is_sequential(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $product1Data = [
            'name' => 'Product 1',
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
            'purchase_price' => 5.00,
            'sale_price' => 10.00,
            'stock' => 50,
            'min_stock' => 10,
        ];

        $response1 = $this->postJson('/api/v1/products', $product1Data);
        $response1->assertStatus(201);
        $sku1 = $response1->json('data.sku');

        $product2Data = [
            'name' => 'Product 2',
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
            'purchase_price' => 8.00,
            'sale_price' => 15.00,
            'stock' => 30,
            'min_stock' => 5,
        ];

        $response2 = $this->postJson('/api/v1/products', $product2Data);
        $response2->assertStatus(201);
        $sku2 = $response2->json('data.sku');

        $this->assertNotEquals($sku1, $sku2);
        $this->assertEquals(6, strlen($sku1));
        $this->assertEquals(6, strlen($sku2));
        $this->assertMatchesRegularExpression('/^\d{6}$/', $sku1);
        $this->assertMatchesRegularExpression('/^\d{6}$/', $sku2);
    }

    public function test_cashier_cannot_remove_barcode(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($admin);

        $product = Product::create([
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
            'sku' => '000001',
            'name' => 'Barcode Test',
            'sale_price' => 10.00,
        ]);

        $barcode = $product->barcodes()->create([
            'code' => '7501020526013',
            'type' => 'EAN-13',
            'is_primary' => true,
        ]);

        $cashier = User::factory()->create(['role' => 'cashier', 'is_active' => true]);
        Sanctum::actingAs($cashier);

        $response = $this->deleteJson("/api/v1/products/{$product->id}/barcodes/{$barcode->id}");

        $response->assertStatus(403);
        $this->assertDatabaseHas('product_barcodes', ['id' => $barcode->id]);
    }

    public function test_admin_can_remove_barcode(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $product = Product::create([
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
            'sku' => '000001',
            'name' => 'Barcode Delete Test',
            'sale_price' => 10.00,
        ]);

        $barcode = $product->barcodes()->create([
            'code' => '7501020526013',
            'type' => 'EAN-13',
            'is_primary' => true,
        ]);

        $response = $this->deleteJson("/api/v1/products/{$product->id}/barcodes/{$barcode->id}");

        $response->assertStatus(200);
        $this->assertDatabaseMissing('product_barcodes', ['id' => $barcode->id]);
    }

    public function test_cashier_cannot_add_barcode(): void
    {
        $user = User::factory()->create(['role' => 'cashier', 'is_active' => true]);
        Sanctum::actingAs($user);

        $product = Product::create([
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
            'sku' => '000001',
            'name' => 'Barcode Add Test',
            'sale_price' => 10.00,
        ]);

        $response = $this->postJson("/api/v1/products/{$product->id}/barcodes", [
            'code' => '7501020526013',
            'type' => 'EAN-13',
        ]);

        $response->assertStatus(403);
    }

    public function test_duplicate_barcode_via_create_product_fails(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $productA = Product::create([
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
            'sku' => '000001',
            'name' => 'Product A',
            'sale_price' => 10.00,
        ]);

        $productA->barcodes()->create([
            'code' => '7501020526013',
            'type' => 'EAN-13',
            'is_primary' => true,
        ]);

        $response = $this->postJson('/api/v1/products', [
            'name' => 'Product B',
            'category_id' => $this->category->id,
            'unit_id' => $this->unit->id,
            'purchase_price' => 8.00,
            'sale_price' => 15.00,
            'stock' => 30,
            'min_stock' => 5,
            'barcodes' => [
                ['code' => '7501020526013', 'type' => 'EAN-13', 'is_primary' => true],
            ],
        ]);

        $response->assertStatus(422)
            ->assertJson([
                'success' => false,
                'message' => 'El código de barras ya está registrado en otro producto.',
            ]);
    }
}
