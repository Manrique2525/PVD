<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\AddBarcodeRequest;
use App\Http\Requests\Product\StoreProductRequest;
use App\Http\Requests\Product\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Models\ProductBarcode;
use App\Services\ProductLookupService;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    public function __construct(
        private ProductLookupService $lookupService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = $this->lookupService->search(
            $request->input('search'),
            $request->input('category_id'),
            $request->input('brand_id'),
            $request->boolean('is_active', true),
            $request->boolean('low_stock', false)
        );

        $sort = $request->input('sort', 'name');
        $order = $request->input('order', 'asc');

        $allowedSorts = ['name', 'created_at', 'sale_price', 'stock', 'sku'];

        if (in_array($sort, $allowedSorts)) {
            $query->orderBy($sort, $order === 'desc' ? 'desc' : 'asc');
        }

        $products = $query->paginate($request->input('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => ProductResource::collection($products),
            'meta' => [
                'current_page' => $products->currentPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
                'last_page' => $products->lastPage(),
            ],
        ]);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        try {
            $product = DB::transaction(function () use ($request) {
                $product = Product::create($request->validated());

                if ($request->has('barcodes')) {
                    foreach ($request->input('barcodes', []) as $index => $barcodeData) {
                        $product->barcodes()->create([
                            'code' => $barcodeData['code'],
                            'type' => $barcodeData['type'] ?? 'UNKNOWN',
                            'is_primary' => $index === 0 ? true : ($barcodeData['is_primary'] ?? false),
                        ]);
                    }
                }

                return $product->load(['category', 'brand', 'unit', 'barcodes']);
            });
        } catch (QueryException $e) {
            if ($this->isBarcodeUniqueViolation($e)) {
                return response()->json([
                    'success' => false,
                    'message' => 'El código de barras ya está registrado en otro producto.',
                ], 422);
            }
            if ($this->isPrimaryBarcodeViolation($e)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ya existe un código de barras principal para este producto.',
                ], 422);
            }
            throw $e;
        }

        return response()->json([
            'success' => true,
            'data' => new ProductResource($product),
            'message' => 'Producto creado exitosamente.',
        ], 201);
    }

    public function show(Product $product): JsonResponse
    {
        $product->load(['category', 'brand', 'unit', 'barcodes']);

        return response()->json([
            'success' => true,
            'data' => new ProductResource($product),
        ]);
    }

    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $product = DB::transaction(function () use ($request, $product) {
            $product->update($request->validated());

            return $product->load(['category', 'brand', 'unit', 'barcodes']);
        });

        return response()->json([
            'success' => true,
            'data' => new ProductResource($product),
            'message' => 'Producto actualizado exitosamente.',
        ]);
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->update(['is_active' => false]);

        return response()->json([
            'success' => true,
            'message' => 'Producto desactivado exitosamente.',
        ]);
    }

    public function barcode(string $code): JsonResponse
    {
        $product = $this->lookupService->lookupByBarcode($code);

        if (!$product) {
            return response()->json([
                'success' => false,
                'message' => 'No se encontró producto con ese código de barras.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => new ProductResource($product),
        ]);
    }

    public function addBarcode(AddBarcodeRequest $request, Product $product): JsonResponse
    {
        try {
            $barcode = $product->barcodes()->create([
                'code' => $request->validated('code'),
                'type' => $request->validated('type', 'UNKNOWN'),
                'is_primary' => $request->boolean('is_primary', false),
            ]);
        } catch (QueryException $e) {
            if ($this->isBarcodeUniqueViolation($e)) {
                return response()->json([
                    'success' => false,
                    'message' => 'El código de barras ya está registrado en otro producto.',
                ], 422);
            }
            if ($this->isPrimaryBarcodeViolation($e)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ya existe un código de barras principal para este producto.',
                ], 422);
            }
            throw $e;
        }

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $barcode->id,
                'code' => $barcode->code,
                'type' => $barcode->type,
                'is_primary' => $barcode->is_primary,
            ],
            'message' => 'Código de barras agregado exitosamente.',
        ], 201);
    }

    public function removeBarcode(Product $product, ProductBarcode $barcode): JsonResponse
    {
        if (!auth()->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'No autorizado.',
            ], 403);
        }

        if ($barcode->product_id !== $product->id) {
            return response()->json([
                'success' => false,
                'message' => 'El código de barras no pertenece a este producto.',
            ], 400);
        }

        $barcode->delete();

        return response()->json([
            'success' => true,
            'message' => 'Código de barras eliminado exitosamente.',
        ]);
    }

    private function isBarcodeUniqueViolation(QueryException $e): bool
    {
        $message = $e->getMessage();
        return str_contains($message, 'product_barcodes_code_unique')
            || str_contains($message, 'UNIQUE constraint failed: product_barcodes.code');
    }

    private function isPrimaryBarcodeViolation(QueryException $e): bool
    {
        $message = $e->getMessage();
        return str_contains($message, 'idx_barcodes_primary_per_product')
            || str_contains($message, 'UNIQUE constraint failed: product_barcodes.product_id');
    }
}
