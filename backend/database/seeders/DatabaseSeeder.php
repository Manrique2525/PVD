<?php

namespace Database\Seeders;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->call([
            UnitSeeder::class,
            CategorySeeder::class,
            BrandSeeder::class,
            ProductSeeder::class,
        ]);

        // Create admin user
        User::create([
            'name' => 'Administrador',
            'email' => 'admin@progateway.mx',
            'password' => 'password',
            'role' => User::ROLE_ADMIN,
            'is_active' => true,
        ]);

        // Create cashier user
        User::create([
            'name' => 'Cajero',
            'email' => 'cajero@progateway.mx',
            'password' => 'password',
            'role' => User::ROLE_CASHIER,
            'is_active' => true,
        ]);

        // Default settings
        Setting::set('business_name', 'Mi Abarrotera', 'string', 'business');
        Setting::set('currency', 'MXN', 'string', 'business');
        Setting::set('tax_included', 'true', 'boolean', 'business');
        Setting::set('cashier_discount_limit', '10', 'integer', 'pos');
        Setting::set('min_stock_alert', '5', 'integer', 'inventory');
    }
}
