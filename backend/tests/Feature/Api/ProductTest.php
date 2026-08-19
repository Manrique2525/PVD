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
}
