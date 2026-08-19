<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Bebidas', 'description' => 'Refrescos, jugos, agua, cervezas'],
            ['name' => 'Botanas', 'description' => 'Papas, galletas, snacks'],
            ['name' => 'Abarrotes', 'description' => 'Arroz, frijol, azúcar, sal'],
            ['name' => 'Lácteos', 'description' => 'Leche, queso, crema, yogurt'],
            ['name' => 'Limpieza', 'description' => 'Jabón, cloro, detergente'],
            ['name' => 'Higiene', 'description' => 'Jabón, pasta, shampoo'],
            ['name' => 'Dulces', 'description' => 'Chocolate, caramelo, gum'],
            ['name' => 'Enlatados', 'description' => 'Atún, sopa, frijoles en lata'],
            ['name' => 'Pan', 'description' => 'Pan de caja, tortillas, bolillo'],
            ['name' => 'Carnes', 'description' => 'Pollo, res, cerdo, pescado'],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(
                ['name' => $category['name']],
                ['description' => $category['description']]
            );
        }
    }
}
