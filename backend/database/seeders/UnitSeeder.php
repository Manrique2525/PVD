<?php

namespace Database\Seeders;

use App\Models\Unit;
use Illuminate\Database\Seeder;

class UnitSeeder extends Seeder
{
    public function run(): void
    {
        $units = [
            ['name' => 'Pieza', 'short_name' => 'pza'],
            ['name' => 'Kilogramo', 'short_name' => 'kg'],
            ['name' => 'Gramo', 'short_name' => 'g'],
            ['name' => 'Litro', 'short_name' => 'L'],
            ['name' => 'Mililitro', 'short_name' => 'ml'],
            ['name' => 'Caja', 'short_name' => 'cj'],
            ['name' => 'Paquete', 'short_name' => 'pq'],
            ['name' => 'Docena', 'short_name' => 'doc'],
            ['name' => 'Metro', 'short_name' => 'm'],
            ['name' => 'Manojo', 'short_name' => 'mjo'],
        ];

        foreach ($units as $unit) {
            Unit::updateOrCreate(
                ['name' => $unit['name']],
                ['short_name' => $unit['short_name']]
            );
        }
    }
}
