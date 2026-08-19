<?php

namespace Tests\Feature\Api;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CategoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_list_categories(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        Category::create(['name' => 'Test Category']);

        $response = $this->getJson('/api/v1/categories');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ]);
    }

    public function test_admin_can_create_category(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/categories', [
            'name' => 'New Category',
            'description' => 'A test category',
        ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'message' => 'Categoría creada exitosamente.',
            ]);

        $this->assertDatabaseHas('categories', ['name' => 'New Category']);
    }

    public function test_cashier_cannot_create_category(): void
    {
        $user = User::factory()->create(['role' => 'cashier', 'is_active' => true]);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/categories', [
            'name' => 'New Category',
        ]);

        $response->assertStatus(403);
    }

    public function test_admin_can_update_category(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $category = Category::create(['name' => 'Original']);

        $response = $this->putJson("/api/v1/categories/{$category->id}", [
            'name' => 'Updated',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => ['name' => 'Updated'],
            ]);
    }

    public function test_admin_can_delete_category(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $category = Category::create(['name' => 'To Delete']);

        $response = $this->deleteJson("/api/v1/categories/{$category->id}");

        $response->assertStatus(200);
        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }

    public function test_cannot_delete_category_with_products(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
        Sanctum::actingAs($user);

        $category = Category::create(['name' => 'With Products']);

        $unit = \App\Models\Unit::create(['name' => 'Pieza', 'short_name' => 'pza']);

        Product::create([
            'category_id' => $category->id,
            'unit_id' => $unit->id,
            'sku' => '000001',
            'name' => 'Test Product',
            'sale_price' => 10.00,
        ]);

        $response = $this->deleteJson("/api/v1/categories/{$category->id}");

        $response->assertStatus(400)
            ->assertJson([
                'success' => false,
                'message' => 'No se puede eliminar una categoría con productos asociados.',
            ]);
    }

    public function test_unauthenticated_user_cannot_access_categories(): void
    {
        $response = $this->getJson('/api/v1/categories');

        $response->assertStatus(401);
    }
}
