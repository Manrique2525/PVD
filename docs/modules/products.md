# Módulo Productos — PRO GATEWAY POS

## Descripción

Gestión completa del catálogo de productos: CRUD, códigos de barras, búsqueda, categorías y marcas.

## Códigos de Barras

### Unicidad global

El campo `code` en `product_barcodes` tiene una restricción UNIQUE a nivel de tabla — un mismo código de barras no puede existir en dos productos diferentes. Si se intenta registrar un código ya existente, la API retorna 422 con el mensaje: *"El código de barras ya está registrado en otro producto."*

Esto es fundamental para el escaneo: un código escaneado siempre identifica un único producto.

### Código principal por producto

Existe un índice parcial que garantiza máximo un código principal por producto a nivel de base de datos:

```sql
CREATE UNIQUE INDEX idx_barcodes_primary_per_product
  ON product_barcodes (product_id) WHERE is_primary = 1;
```

La aplicación puede tener múltiples códigos por producto, pero solo uno puede ser marcado como principal.

### Gestión de barcodes

La gestión de códigos de barras (agregar, eliminar, establecer principal) está disponible tanto en el formulario de creación como en el de edición del producto.

## SKU

Los SKUs se generan automáticamente con el siguiente patrón:

- Formato: 6 dígitos con cero a la izquierda (ej: `000001`, `000002`, ...)
- Generación: dentro de una transacción con `lockForUpdate()` para garantizar unicidad bajo concurrencia
- No se reutilizan SKUs de productos eliminados/desactivados

## Búsqueda

La búsqueda de productos usa `LOWER() LIKE` en el backend. Esto es una decisión intencional para compatibilidad con ambas bases de datos soportadas:

- **SQLite** (almacenamiento offline en el frontend)
- **PostgreSQL** (base de datos del servidor)

Ambas soportan `LOWER()` y `LIKE`, por lo que la lógica de búsqueda es idéntica en ambos entornos.

## Desactivación

Los productos se desactivan con el campo `is_active` (boolean). No se usa `deleted_at` (soft delete). Un producto desactivado:

- No aparece en búsquedas del POS
- No se puede vender
- Conserva su historial de ventas e inventario
- Puede reactivarse

## Permisos

| Acción | Admin | Cajero |
|--------|-------|--------|
| Ver productos | ✅ | ✅ |
| Crear producto | ✅ | ❌ |
| Editar producto | ✅ | ❌ |
| Desactivar producto | ✅ | ❌ |
| Agregar barcode | ✅ | ❌ |
| Eliminar barcode | ✅ | ❌ |
| Establecer barcode principal | ✅ | ❌ |
