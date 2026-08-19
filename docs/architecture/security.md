# Seguridad — PRO GATEWAY POS

## Principios

1. **Nunca confiar en el frontend** — Toda validación en backend
2. **Menor privilegio** — Cada usuario solo puede hacer lo que su rol permite
3. **Defensa en profundidad** — Múltiples capas de seguridad
4. **Registro de auditoría** — Acciones críticas se registran

## Autenticación

### Laravel Sanctum

```
Usuario → Login (email + password) → Token Bearer
Token → Header Authorization: Bearer {token}
Token → Expiración configurable
```

### Flujo

1. Usuario envía email + password
2. Backend valida credenciales
3. Backend genera token Sanctum
4. Token se guarda en frontend (caché)
5. Token se envía en cada request
6. Backend valida token en cada request
7. Si token inválido/expirado → 401

### Password

- Hashing con bcrypt (cost factor 12)
- Nunca guardar passwords en texto plano
- Nunca mostrar password en logs o respuestas
- Mínimo 8 caracteres

### Tokens

- Un token por sesión/dispositivo
- Revocable individualmente
- Expiración configurable (default: 24 horas)
- Se regenera al cambiar password

## Autorización

### Roles

| Rol | Permisos |
|-----|----------|
| ADMINISTRADOR | Todo |
| CAJERO | POS, ver inventario, cerrar caja, ver sus ventas |

### Policies Laravel

```php
// ProductPolicy
class ProductPolicy
{
    public function viewAny(User $user) { return true; }
    public function view(User $user, Product $product) { return true; }
    public function create(User $user) { return $user->isAdmin(); }
    public function update(User $user, Product $product) { return $user->isAdmin(); }
    public function delete(User $user, Product $product) { return $user->isAdmin(); }
}

// SalePolicy
class SalePolicy
{
    public function viewAny(User $user) { return true; }
    public function view(User $user, Sale $sale) { return true; }
    public function create(User $user) { return true; } // Todos pueden vender
    public function cancel(User $user, Sale $sale) { return $user->isAdmin(); }
    public function returnSale(User $user, Sale $sale) { return $user->isAdmin(); }
}

// CashSessionPolicy
class CashSessionPolicy
{
    public function open(User $user) { return true; }
    public function close(User $user, CashSession $session) { return true; }
    public function withdrawal(User $user) { return $user->isAdmin(); }
    public function entry(User $user) { return $user->isAdmin(); }
}
```

### Middleware

```php
Route::middleware('auth:sanctum')->group(function () {
    // Todas las rutas API requieren autenticación
});

Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
    // Solo administradores
    Route::apiResource('users', UserController::class);
    Route::post('/inventory/adjust', [InventoryController::class, 'adjust']);
});
```

## Validación

### Backend SIEMPRE

```php
// Ejemplo: StoreSaleRequest
class StoreSaleRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_price' => 'required|numeric|min:0',
            'payments' => 'required|array|min:1',
            'payments.*.method' => 'required|in:cash,card,transfer,other',
            'payments.*.amount' => 'required|numeric|min:0.01',
        ];
    }
}
```

### Reglas de Negocio en Backend

```php
// Verificar stock suficiente
foreach ($items as $item) {
    $product = Product::findOrFail($item['product_id']);
    if ($product->stock < $item['quantity']) {
        throw new ValidationException('Stock insuficiente');
    }
}

// Verificar que pagos cubren total
$totalPagado = collect($payments)->sum('amount');
if ($totalPagado < $total) {
    throw new ValidationException('Pagos no cubren el total');
}
```

## Rate Limiting

```php
// Login: máximo 5 intentos por minuto
Route::post('/auth/login', [AuthController::class, 'login'])
    ->middleware('throttle:5,1');

// API general: 60 requests por minuto
Route::middleware('throttle:60,1')->group(function () {
    // Rutas API
});

// Sync: 30 requests por minuto
Route::post('/sync/push', [SyncController::class, 'push'])
    ->middleware('throttle:30,1');
```

## Protección CSRF

- Laravel Sanctum maneja CSRF automáticamente
- SPA mode: cookie-based authentication
- API mode: token-based authentication
- Usaremos API mode para PWA

## Protección XSS

- Blade templates: escaping automático
- Vue: escaping automático en interpolación `{{ }}`
- Nunca usar `v-html` con contenido del usuario
- Sanitizar inputs en backend

## Protección SQL Injection

- Eloquent ORM: parameterized queries
- Query Builder: parameterized queries
- Nunca usar raw queries sin parametrizar
- Nunca concatenar input del usuario en queries

## Headers de Seguridad

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: default-src 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

## Auditoría

### Qué registrar

| Acción | Quién | Detalles |
|--------|-------|----------|
| Login | usuario | email, IP, resultado |
| Logout | usuario | |
| Crear producto | usuario | datos nuevos |
| Editar producto | usuario | cambios |
| Desactivar producto | usuario | |
| Ajuste inventario | usuario | antes/después |
| Cancelar venta | usuario | motivo |
| Devolución | usuario | motivo |
| Descuento | usuario | monto, motivo |
| Apertura caja | usuario | fondo inicial |
| Cierre caja | usuario | montos |
| Crear compra | usuario | proveedor, total |
| Crear usuario | usuario | email, rol |

### Estructura del Log

```json
{
  "id": 1,
  "user_id": 1,
  "business_id": 1,
  "action": "product.updated",
  "entity_type": "Product",
  "entity_id": "uuid-producto-001",
  "old_values": { "price_sale": 18.00 },
  "new_values": { "price_sale": 20.00 },
  "ip_address": "192.168.1.100",
  "user_agent": "Mozilla/5.0...",
  "created_at": "2025-01-15T10:30:00Z"
}
```

## Seguridad Offline

- Token de Sanctum se cachea localmente
- Caché se limpia al cerrar sesión
- Datos locales no se envían a terceros
- No hay logging a servicios externos

## HTTPS en Producción

- Obligatorio en producción
- Certificado SSL/TLS
- Redirect automático HTTP → HTTPS
- HSTS habilitado

## Variables de Entorno

```
APP_KEY=base64:...
DB_PASSWORD=...
SANCTUM_STATEFUL_DOMAINS=...
SESSION_DRIVER=cookie
SESSION_LIFETIME=1440
```

- Nunca commitear .env
- Usar .env.example como plantilla
- Rotar APP_KEY periódicamente
