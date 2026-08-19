# Arquitectura Backend — PRO GATEWAY POS

## Stack

- PHP 8.3+ (8.4 compatible/recommended)
- Laravel 12
- PostgreSQL
- Laravel Sanctum
- Composer

## Estructura de Directorios

```
backend/
├── app/
│   ├── Console/
│   │   └── Commands/
│   ├── Exceptions/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Api/
│   │   │   │   ├── V1/
│   │   │   │   │   ├── AuthController.php
│   │   │   │   │   ├── ProductController.php
│   │   │   │   │   ├── CategoryController.php
│   │   │   │   │   ├── BrandController.php
│   │   │   │   │   ├── SaleController.php
│   │   │   │   │   ├── PosController.php
│   │   │   │   │   ├── CashController.php
│   │   │   │   │   ├── InventoryController.php
│   │   │   │   │   ├── PurchaseController.php
│   │   │   │   │   ├── SupplierController.php
│   │   │   │   │   ├── CustomerController.php
│   │   │   │   │   ├── UserController.php
│   │   │   │   │   ├── ReportController.php
│   │   │   │   │   └── SyncController.php
│   │   │   │   └── Controller.php
│   │   ├── Middleware/
│   │   │   ├── CheckRole.php
│   │   │   └── EnsureCashSessionOpen.php
│   │   └── Requests/
│   │       ├── Auth/
│   │       │   └── LoginRequest.php
│   │       ├── Product/
│   │       │   ├── StoreProductRequest.php
│   │       │   └── UpdateProductRequest.php
│   │       ├── Sale/
│   │       │   ├── StoreSaleRequest.php
│   │       │   └── CancelSaleRequest.php
│   │       ├── Cash/
│   │       │   ├── OpenCashRequest.php
│   │       │   └── CloseCashRequest.php
│   │       ├── Inventory/
│   │       │   └── AdjustInventoryRequest.php
│   │       └── Purchase/
│   │           └── StorePurchaseRequest.php
│   ├── Models/
│   │   ├── Business.php
│   │   ├── User.php
│   │   ├── Product.php
│   │   ├── ProductBarcode.php
│   │   ├── Category.php
│   │   ├── Brand.php
│   │   ├── Unit.php
│   │   ├── Sale.php
│   │   ├── SaleItem.php
│   │   ├── Payment.php
│   │   ├── CashSession.php
│   │   ├── CashMovement.php
│   │   ├── InventoryMovement.php
│   │   ├── Purchase.php
│   │   ├── PurchaseItem.php
│   │   ├── Supplier.php
│   │   ├── Customer.php
│   │   ├── AuditLog.php
│   │   ├── SyncOperation.php
│   │   └── SyncCursor.php
│   ├── Policies/
│   │   ├── ProductPolicy.php
│   │   ├── SalePolicy.php
│   │   ├── CashSessionPolicy.php
│   │   ├── PurchasePolicy.php
│   │   ├── UserPolicy.php
│   │   └── SupplierPolicy.php
│   ├── Resources/
│   │   ├── ProductResource.php
│   │   ├── SaleResource.php
│   │   ├── SaleItemResource.php
│   │   ├── CashSessionResource.php
│   │   └── ...
│   ├── Services/
│   │   ├── PosService.php
│   │   ├── CashService.php
│   │   ├── InventoryService.php
│   │   ├── PurchaseService.php
│   │   ├── ReportService.php
│   │   ├── SyncService.php
│   │   └── AuditService.php
│   └── Jobs/
│       ├── SyncPushJob.php
│       └── SyncPullJob.php
├── bootstrap/
├── config/
├── database/
│   ├── migrations/
│   └── seeders/
├── routes/
│   └── api.php
├── tests/
│   ├── Unit/
│   ├── Feature/
│   └── Api/
└── composer.json
```

## Patrón de Capas

```
Controller → Service → Model → Database
    ↑           ↑
  Request     Policy
```

### Controller
- Recibe request
- Valida con Request class
- Verifica autorización con Policy
- Llama a Service
- Retorna Resource

### Service
- Lógica de negocio
- Transacciones de base de datos
- Validaciones complejas
- Cálculos

### Model
- Eloquent ORM
- Relationships
- Scopes
- Accessors/Mutators

### Request
- Validación de campos
- Reglas de negocio básicas

### Policy
- Autorización por rol
- Verificación de permisos

### Resource
- Transformación de respuesta
- Formateo de datos

## Ejemplo: Crear Venta

```php
// 1. Controller recibe
class PosController extends Controller
{
    public function checkout(StoreSaleRequest $request, PosService $posService)
    {
        $sale = $posService->createSale(
            $request->validated(),
            $request->user()
        );

        return new SaleResource($sale);
    }
}

// 2. Request valida
class StoreSaleRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'payments' => 'required|array|min:1',
            'payments.*.method' => 'required|in:cash,card,transfer,other',
            'payments.*.amount' => 'required|numeric|min:0.01',
        ];
    }
}

// 3. Service procesa
class PosService
{
    public function createSale(array $data, User $user): Sale
    {
        return DB::transaction(function () use ($data, $user) {
            // Calcular totales
            $subtotal = collect($data['items'])->sum(fn($item) =>
                $item['unit_price'] * $item['quantity']
            );

            // Crear venta
            $sale = Sale::create([
                'business_id' => $user->business_id,
                'user_id' => $user->id,
                'subtotal' => $subtotal,
                'total' => $subtotal,
                'status' => 'completed',
            ]);

            // Crear items y actualizar stock
            foreach ($data['items'] as $item) {
                SaleItem::create([
                    'sale_id' => $sale->id,
                    'product_id' => $item['product_id'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'total' => $item['unit_price'] * $item['quantity'],
                ]);

                InventoryMovement::create([
                    'product_id' => $item['product_id'],
                    'type' => 'sale',
                    'quantity' => -$item['quantity'],
                    'reference_type' => 'Sale',
                    'reference_id' => $sale->id,
                    'user_id' => $user->id,
                ]);

                Product::where('id', $item['product_id'])
                    ->decrement('stock', $item['quantity']);
            }

            // Crear pagos
            foreach ($data['payments'] as $payment) {
                Payment::create([
                    'sale_id' => $sale->id,
                    'method' => $payment['method'],
                    'amount' => $payment['amount'],
                    'reference' => $payment['reference'] ?? null,
                ]);
            }

            // Auditar
            AuditService::log($user, 'sale.created', $sale);

            return $sale;
        });
    }
}
```

## Convenciones

### Controllers
- Método index: listar
- Método store: crear
- Método show: detalle
- Método update: actualizar
- Método destroy: eliminar/desactivar
- Métodos personalizados: nombre descriptivo

### Services
- Un service por dominio
- Métodos públicos descriptivos
- Transacciones cuando hay múltiples writes
- Inyección de dependencias

### Models
- Sin lógica de negocio compleja
- Relationships declaradas
- Scopes para consultas frecuentes
-casts para tipos

### Requests
- Una Request por operación de escritura
- Reglas de validación completas
- Mensajes de error en español

### Resources
- Un Resource por modelo
- Formato consistente
- Incluir solo campos necesarios

## Migraciones

Crear migraciones en orden:

1. businesses
2. units (datos iniciales)
3. users
4. categories
5. brands
6. products
7. product_barcodes
8. suppliers
9. customers
10. cash_sessions
11. sales
12. sale_items
13. payments
14. cash_movements
15. inventory_movements
16. purchases
17. purchase_items
18. settings
19. audit_logs
20. sync_operations
21. sync_cursors

## Seeders

- RoleSeeder (admin, cashier)
- UnitSeeder (pieza, kg, litro, etc)
- CategorySeeder (categorías iniciales)
- UserSeeder (admin por defecto)
- SettingSeeder (configuración inicial)
