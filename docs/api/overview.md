# API — PRO GATEWAY POS

## Estructura General

Todas las APIs usan el prefijo: `/api/v1/`

## Autenticación

```
POST   /api/v1/auth/login          Iniciar sesión
POST   /api/v1/auth/logout         Cerrar sesión
GET    /api/v1/auth/me             Usuario actual
```

Headers para rutas autenticadas:
```
Authorization: Bearer {token}
Content-Type: application/json
```

## Productos

```
GET    /api/v1/products            Listar productos
POST   /api/v1/products            Crear producto
GET    /api/v1/products/{id}       Detalle producto
PUT    /api/v1/products/{id}       Actualizar producto
DELETE /api/v1/products/{id}       Desactivar producto
GET    /api/v1/products/search     Buscar productos
POST   /api/v1/products/import     Importar CSV/Excel
GET    /api/v1/products/export     Exportar CSV/Excel
```

## Códigos de Barras

```
POST   /api/v1/products/{id}/barcodes      Agregar código (admin)
DELETE /api/v1/products/{id}/barcodes/{id}  Eliminar código (admin)
```

### Respuestas de error

**422 — Código duplicado** (POST `/products/{product}/barcodes`):
```json
{
  "message": "El código de barras ya está registrado en otro producto.",
  "errors": {
    "code": ["El código de barras ya está registrado en otro producto."]
  }
}
```

**403 — Solo administrador** (DELETE `/products/{product}/barcodes/{barcode}`):
```json
{
  "message": "No tiene permisos para realizar esta acción."
}
```

## Categorías

```
GET    /api/v1/categories          Listar
POST   /api/v1/categories          Crear
PUT    /api/v1/categories/{id}     Actualizar
DELETE /api/v1/categories/{id}     Desactivar
```

## Marcas

```
GET    /api/v1/brands              Listar
POST   /api/v1/brands              Crear
PUT    /api/v1/brands/{id}         Actualizar
DELETE /api/v1/brands/{id}         Desactivar
```

## Punto de Venta

```
POST   /api/v1/pos/scan            Escanear código
POST   /api/v1/pos/checkout        Finalizar venta
POST   /api/v1/pos/ticket/{id}     Generar ticket
```

## Ventas

```
GET    /api/v1/sales               Listar ventas
GET    /api/v1/sales/{id}          Detalle venta
POST   /api/v1/sales/{id}/cancel   Cancelar venta
POST   /api/v1/sales/{id}/return   Devolver venta
GET    /api/v1/sales/{id}/ticket   Ticket
```

## Pagos

```
POST   /api/v1/sales/{id}/payments  Agregar pago
GET    /api/v1/sales/{id}/payments  Listar pagos
```

## Caja

```
POST   /api/v1/cash/open           Abrir caja
POST   /api/v1/cash/close          Cerrar caja
GET    /api/v1/cash/current        Sesión actual
GET    /api/v1/cash/history        Historial sesiones
POST   /api/v1/cash/withdrawal     Retiro
POST   /api/v1/cash/entry          Entrada
GET    /api/v1/cash/movements      Movimientos sesión
```

## Inventario

```
GET    /api/v1/inventory             Listar movimientos
POST   /api/v1/inventory/adjust      Ajuste manual
GET    /api/v1/inventory/{productId} Kardex producto
GET    /api/v1/inventory/alerts      Alertas bajo stock
```

## Compras

```
GET    /api/v1/purchases            Listar
POST   /api/v1/purchases            Crear
GET    /api/v1/purchases/{id}       Detalle
PUT    /api/v1/purchases/{id}       Actualizar
POST   /api/v1/purchases/{id}/receive  Recibir
```

## Proveedores

```
GET    /api/v1/suppliers            Listar
POST   /api/v1/suppliers            Crear
PUT    /api/v1/suppliers/{id}       Actualizar
DELETE /api/v1/suppliers/{id}       Desactivar
```

## Clientes

```
GET    /api/v1/customers            Listar
POST   /api/v1/customers            Crear
PUT    /api/v1/customers/{id}       Actualizar
DELETE /api/v1/customers/{id}       Desactivar
```

## Usuarios

```
GET    /api/v1/users                Listar
POST   /api/v1/users                Crear
GET    /api/v1/users/{id}           Detalle
PUT    /api/v1/users/{id}           Actualizar
DELETE /api/v1/users/{id}           Desactivar
```

## Reportes

```
GET    /api/v1/reports/sales             Ventas por rango
GET    /api/v1/reports/sales/summary     Resumen ventas día
GET    /api/v1/reports/top-products      Productos más vendidos
GET    /api/v1/reports/inventory         Inventario actual
GET    /api/v1/reports/inventory/alerts  Bajo stock
GET    /api/v1/reports/cash              Reporte caja
```

## Sincronización

```
POST   /api/v1/sync/push            Subir cambios locales
GET    /api/v1/sync/pull            Bajar cambios servidor
GET    /api/v1/sync/status          Estado sync
```

## Formato de Respuesta

### Éxito (200/201)

```json
{
  "success": true,
  "data": { ... },
  "message": "Producto creado exitosamente"
}
```

### Lista (200)

```json
{
  "success": true,
  "data": [ ... ],
  "meta": {
    "current_page": 1,
    "per_page": 20,
    "total": 150,
    "last_page": 8
  }
}
```

### Error (400/401/403/404/422/500)

```json
{
  "success": false,
  "message": "Error message",
  "errors": {
    "field": ["Error detail"]
  }
}
```

### Offline (cuando aplica)

```json
{
  "success": true,
  "data": { "id": "uuid-local", "status": "pending_sync" },
  "message": "Venta guardada localmente. Se sincronizará cuando haya conexión."
}
```

## Paginación

```
GET /api/v1/products?page=1&per_page=20
GET /api/v1/products?page=2&per_page=20
```

## Filtrado

```
GET /api/v1/products?category_id=1
GET /api/v1/products?brand_id=2
GET /api/v1/products?is_active=true
GET /api/v1/products?search=coca
```

## Ordenamiento

```
GET /api/v1/products?sort=name&order=asc
GET /api/v1/sales?sort=created_at&order=desc
```
