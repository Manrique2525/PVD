<?php

namespace Tests\Feature\Api;

use App\Models\Brand;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BrandTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_list_brands(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        Brand::create(['name' => 'Test Brand']);

        $response = $this->getJson('/api/v1/brands');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ]);
    }

    public function test_admin_can_create_brand(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/brands', [
            'name' => 'New Brand',
        ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'message' => 'Marca creada exitosamente.',
            ]);

        $this->assertDatabaseHas('brands', ['name' => 'New Brand']);
    }

    public function test_cashier_cannot_create_brand(): void
    {
        $user = User::factory()->create(['role' => 'cashier', 'is_active' => true]);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/brands', [
            'name' => 'New Brand',
        ]);

        $response->assertStatus(403);
    }

    public function test_admin_can_update_brand(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $brand = Brand::create(['name' => 'Original']);

        $response = $this->putJson("/api/v1/brands/{$brand->id}", [
            'name' => 'Updated',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => ['name' => 'Updated'],
            ]);
    }

    public function test_admin_can_delete_brand(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $brand = Brand::create(['name' => 'To Delete']);

        $response = $this->deleteJson("/api/v1/brands/{$brand->id}");

        $response->assertStatus(200);
        $this->assertDatabaseMissing('brands', ['id' => $brand->id]);
    }

    public function test_cannot_delete_brand_with_products(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $brand = Brand::create(['name' => 'With Products']);
        $category = \App\Models\Category::create(['name' => 'Test']);
        $unit = \App\Models\Unit::create(['name' => 'Pieza', 'short_name' => 'pza']);

        Product::create([
            'category_id' => $category->id,
            'brand_id' => $brand->id,
            'unit_id' => $unit->id,
            'sku' => '000001',
            'name' => 'Test Product',
            'sale_price' => 10.00,
        ]);

        $response = $this->deleteJson("/api/v1/brands/{$brand->id}");

        $response->assertStatus(400)
            ->assertJson([
                'success' => false,
                'message' => 'No se puede eliminar una marca con productos asociados.',
            ]);
    }

    public function test_unauthenticated_user_cannot_access_brands(): void
    {
        $response = $this->getJson('/api/v1/brands');

        $response->assertStatus(401);
    }
}
