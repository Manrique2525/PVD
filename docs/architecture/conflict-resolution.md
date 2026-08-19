# Resolución de Conflictos — PRO GATEWAY POS

## 1. Principio

**NO se usa "Last Write Wins" globalmente.**

Cada entidad tiene su propia estrategia de resolución basada en su naturaleza y riesgo.

## 2. Matriz de Resolución por Entidad

### Productos

| Campo | Detección | Resolución | Rationale |
|-------|-----------|------------|-----------|
| `name` | sync_version | Last Write Wins | Campo descriptivo, bajo riesgo |
| `description` | sync_version | Last Write Wins | Campo descriptivo |
| `sale_price` | sync_version | Last Write Wins | Admin actualiza, cajero no offline |
| `purchase_price` | sync_version | Last Write Wins | Admin actualiza, cajero no offline |
| `min_stock` | sync_version | Last Write Wins | Admin configura |
| `is_active` | sync_version | Server wins | Desactivar tiene prioridad (seguridad) |
| `is_quick` | sync_version | Last Write Wins | Configuración local |
| `category_id` | sync_version | Server wins | Categoría puede ser eliminada |
| `brand_id` | sync_version | Server wins | Marca puede ser eliminada |
| `image_path` | sync_version | Server wins | Imagen manage server-side |

### Categorías

| Campo | Detección | Resolución | Rationale |
|-------|-----------|------------|-----------|
| `name` | sync_version | Server wins | Nombre único requerido |
| `description` | sync_version | Last Write Wins | Descriptivo |
| `is_active` | sync_version | Server wins | Seguridad: desactivar tiene prioridad |

### Marcas

| Campo | Detección | Resolución | Rationale |
|-------|-----------|------------|-----------|
| `name` | sync_version | Server wins | Nombre único requerido |
| `is_active` | sync_version | Server wins | Seguridad |

### Unidades

| Campo | Detección | Resolución | Rationale |
|-------|-----------|------------|-----------|
| Solo lectura | N/A | Server siempre | Unidades NO se editan offline |

### Product Barcodes

| Campo | Detección | Resolución | Rationale |
|-------|-----------|------------|-----------|
| `code` | sync_version | Server wins | Unique constraint global |
| `type` | sync_version | Server wins | Server authority |
| `is_active` | sync_version | Server wins | Server authority |

### Sales

| Campo | Detección | Resolución | Rationale |
|-------|-----------|------------|-----------|
| **TODOS los campos** | UUID idempotency | **NEVER overwrite** | **Venta es inmutable post-creación** |
| `status` (cancelación) | Server check | Server validates | Cancelación requiere server |
| `cancellation_reason` | Server check | Server only | Solo admin puede cancelar |

**Regla crítica:** Una vez creada, una venta NUNCA se modifica. Solo se cancela (con motivo) vía server.

### Sale Items

| Campo | Detección | Resolución | Rationale |
|-------|-----------|------------|-----------|
| **TODOS los campos** | UUID idempotency | **NEVER overwrite** | **Item es inmutable post-creación** |

### Payments

| Campo | Detección | Resolución | Rationale |
|-------|-----------|------------|-----------|
| **TODOS los campos** | UUID idempotency | **NEVER overwrite** | **Pago es inmutable post-creación** |

### Inventory Movements

| Campo | Detección | Resolución | Rationale |
|-------|-----------|------------|-----------|
| **TODOS los campos** | UUID idempotency | **NEVER overwrite** | **Append-only ledger** |

**Regla crítica:** Los movimientos de inventario son append-only. NUNCA se modifican ni eliminan.

### Cash Sessions

| Campo | Detección | Resolución | Rationale |
|-------|-----------|------------|-----------|
| `opening_amount` | sync_version | Server wins | Monto validado server |
| `closing_amount` | sync_version | Server wins | Cierre validado server |
| `status` | sync_status | Server wins | Estado controlado server |

### Cash Movements

| Campo | Detección | Resolución | Rationale |
|-------|-----------|------------|-----------|
| `amount` | UUID idempotency | **NEVER overwrite** | Movimiento es append-only |
| `type` | UUID idempotency | **NEVER overwrite** | Tipo inmutable |

### Settings

| Campo | Detección | Resolución | Rationale |
|-------|-----------|------------|-----------|
| `value` | sync_version | Server wins | Configuración server-authoritative |

### Users

| Campo | Detección | Resolución | Rationale |
|-------|-----------|------------|-----------|
| `role` | sync_version | Server wins | Seguridad: roles server-side |
| `is_active` | sync_version | Server wins | Desactivar tiene prioridad |
| `password` | N/A | Server only | NUNCA offline |

## 3. Reglas Generales

### Inmutabilidad

Las siguientes entidades son **inmutables** después de creadas:
- **Sales** — nunca se modifica, solo cancela vía server
- **Sale Items** — nunca se modifica
- **Payments** — nunca se modifica
- **Inventory Movements** — append-only
- **Cash Movements** — append-only

### Server Authority

Los siguientes campos siempre ceden al servidor:
- `is_active` — desactivar tiene prioridad sobre activar
- `status` — estado controlado server-side
- Unique constraints — nombre, SKU, código de barras
- Roles y permisos — siempre server-side

### Last Write Wins (limitado)

Solo se aplica LWW en campos **descriptivos de bajo riesgo**:
- `product.name`, `product.description`
- `category.description`
- `brand.description`
- `product.is_quick`
- `product.min_stock`

### Append-Only

Las siguientes entidades son append-only:
- Inventory movements — se crean, nunca se modifican
- Cash movements — se crean, nunca se modifican
- Audit logs — append-only
- Sync operations — append-only

## 4. Flujo de Resolución

```
Operación push al servidor
  │
  ├─ ¿Es entidad inmutable? (sale, sale_item, payment, movement)
  │   ├─ SÍ: ¿Ya existe? (UUID check)
  │   │   ├─ SÍ: Retornar "already processed" (idempotencia)
  │   │   └─ NO: Procesar, crear, retornar "synced"
  │   └─ NO: continuar
  │
  ├─ ¿Es campo server-authority? (is_active, status, role)
  │   ├─ SÍ: Servidor aplica su valor
  │   │   Retornar "synced" + "server_overwrite"
  │   └─ NO: continuar
  │
  ├─ ¿Es campo LWW? (name, description, min_stock)
  │   ├─ SÍ: Última escritura gana
  │   │   Retornar "synced"
  │   └─ NO: continuar
  │
  ├─ ¿Hay conflicto de unique constraint?
  │   ├─ SÍ: Retornar "conflict" + detalle
  │   └─ NO: Procesar normalmente
  │
  └─ ¿Hay conflicto de stock?
      ├─ SÍ: Retornar "conflict" + "insufficient_stock"
      └─ NO: Procesar, actualizar stock
```

## 5. Detección de Conflictos

### Por sync_version

```sql
-- Servidor verifica
SELECT sync_version FROM products WHERE id = ?;
-- Si client_version < server_version: conflicto potencial
```

### Por UUID (idempotency)

```sql
-- Servidor verifica
SELECT id FROM sync_operations WHERE local_id = ?;
-- Si existe: ya procesado, retornar resultado缓存ado
```

### Por Constraint

```sql
-- Servidor detecta
-- UNIQUE constraint violation en name, sku, code
-- Retorna: "conflict" + "unique_violation" + campo
```

### Por Stock

```sql
-- Servidor verifica
SELECT stock FROM products WHERE id = ?;
-- Si stock < requested_quantity: "insufficient_stock"
```

## 6. UI de Conflictos

### Banner de Estado

```
┌──────────────────────────────────────────────┐
│ 🟢 En línea    Todo sincronizado              │
│ 🟠 Sin conexión    3 ventas pendientes        │
│ 🔄 Sincronizando    Enviando datos...         │
│ 🔴 Error    1 venta con conflicto de stock    │
└──────────────────────────────────────────────┘
```

### Lista de Conflictos (solo si hay)

```
┌──────────────────────────────────────────────┐
│ ⚠️ CONFLICTOS PENDIENTES                     │
├──────────────────────────────────────────────┤
│                                              │
│ Stock insuficiente                           │
│ Venta #abc-123 — Coca-Cola x5               │
│ Stock disponible: 2                          │
│ [Ajustar stock] [Cancelar venta]             │
│                                              │
└──────────────────────────────────────────────┘
```

## 7. Para una Pequeña Abarrotera

### Por qué los conflictos son raros

1. **Un solo dispositivo POS** — elimina conflicto de stock entre dispositivos
2. **Pocos usuarios** (2-3) — baja probabilidad de edición simultánea
3. **Sync cada 5 minutos** — reduce ventana de conflicto
4. **Catálogo cambia poco** — admin actualiza precios/stock esporádicamente

### Conflictos que SÍ pueden ocurrir

| Conflicto | Probabilidad | Mitigación |
|-----------|-------------|-----------|
| Token expirado | Media | 7-day window, health check |
| Stock insuficiente | Muy baja (1 dispositivo) | Notificación admin |
| Unique constraint | Muy baja | Error claro al usuario |

### Estrategia MVP

1. **Un solo POS** — reduce 90% de conflictos
2. **Efectivo offline** — sin gateway de pagos
3. **Admin online** — crea/edita productos con Internet
4. **Sync automática** — cada 5 minutos
5. **Notificación clara** — usuario sabe si hay problemas
