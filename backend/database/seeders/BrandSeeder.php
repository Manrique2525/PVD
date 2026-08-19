<?php

namespace Database\Seeders;

use App\Models\Brand;
use Illuminate\Database\Seeder;

class BrandSeeder extends Seeder
{
    public function run(): void
    {
        $brands = [
            ['name' => 'Coca-Cola'],
            ['name' => 'Pepsi'],
            ['name' => 'Bimbo'],
            ['name' => 'Sabritas'],
            ['name' => 'Barcel'],
            ['name' => 'Nestlé'],
            ['name' => 'Lala'],
            ['name' => 'Alpura'],
            ['name' => 'Herdez'],
            ['name' => 'Knorr'],
            ['name' => 'Suavel'],
            ['name' => 'Botalón'],
            ['name' => 'Marinela'],
            ['name' => 'Gamesa'],
            ['name' => 'Lamar'],
        ];

        foreach ($brands as $brand) {
            Brand::updateOrCreate(['name' => $brand['name']]);
        }
    }
}
