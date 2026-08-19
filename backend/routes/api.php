<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\BrandController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\HealthController;
use App\Http\Controllers\Api\V1\ProductController;
use App\Http\Controllers\Api\V1\UnitController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| PRO GATEWAY POS — API v1
| Prefijo: /api/v1
|
*/

Route::prefix('v1')->group(function () {

    // Health check (public)
    Route::get('/health', HealthController::class)->name('api.health');

    // Auth (public)
    Route::post('/auth/login', [AuthController::class, 'login'])
        ->middleware('throttle:login')
        ->name('api.auth.login');

    // Authenticated routes
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout'])->name('api.auth.logout');
        Route::get('/auth/me', [AuthController::class, 'me'])->name('api.auth.me');

        // Product Catalog
        Route::apiResource('products', ProductController::class);
        Route::get('/products/barcode/{code}', [ProductController::class, 'barcode'])->name('products.barcode');
        Route::post('/products/{product}/barcodes', [ProductController::class, 'addBarcode'])->name('products.barcodes.store');
        Route::delete('/products/{product}/barcodes/{barcode}', [ProductController::class, 'removeBarcode'])->name('products.barcodes.destroy');

        // Categories
        Route::apiResource('categories', CategoryController::class);

        // Brands
        Route::apiResource('brands', BrandController::class);

        // Units (read-only)
        Route::get('/units', [UnitController::class, 'index'])->name('units.index');
        Route::get('/units/{unit}', [UnitController::class, 'show'])->name('units.show');
    });

});
