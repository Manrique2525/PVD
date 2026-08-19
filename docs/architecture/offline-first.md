# Arquitectura Offline-First — PRO GATEWAY POS

## 1. Principio Fundamental

**El POS DEBE funcionar sin Internet.** Esta es la funcionalidad más crítica del sistema.

Si Internet desaparece:
- El cajero sigue vendiendo
- El escáner sigue funcionando
- El inventario se actualiza localmente
- Las ventas se guardan localmente
- Cuando Internet regrese, todo se sincroniza

## 2. Source of Truth

### Online

**PostgreSQL = Source of Truth.**

El servidor es la autoridad final. Todo dato que existe en PostgreSQL es la verdad.

### Offline

**SQLite local = Estado operativo local.**

SQLite es un **snapshot operativo** del catálogo y un **registro transaccional** de ventas offline.

- NO es una segunda fuente de verdad permanente
- NO reemplaza PostgreSQL
- Es un **mirror parcial** del catálogo + **queue** de operaciones pendientes
- Cuando sync completa, SQLite refleja el estado del servidor

### Regla

```
┌─────────────┐         ┌─────────────┐
│  PostgreSQL  │ ◄────── │  SQLite      │
│  (AUTHORITY) │         │  (LOCAL      │
│              │         │   MIRROR)    │
└─────────────┘         └─────────────┘
     SERVER                  DEVICE
```

**El servidor siempre gana en conflictos de datos.**
**Las ventas offline se envían como propuestas al servidor.**
**El servidor valida, acepta o rechaza.**

## 3. Source of Truth por Entidad

| Entidad | Online (PostgreSQL) | Offline (SQLite) | Sync | Escritura Offline |
|---------|-------------------|------------------|------|-------------------|
| **products** | Source of Truth | Mirror (catálogo) | Pull | Solo admin, push pendiente |
| **categories** | Source of Truth | Mirror (catálogo) | Pull | Solo admin, push pendiente |
| **brands** | Source of Truth | Mirror (catálogo) | Pull | Solo admin, push pendiente |
| **units** | Source of Truth | Mirror (catálogo) | Pull | NO escritura offline |
| **product_barcodes** | Source of Truth | Mirror (catálogo) | Pull | Solo admin, push pendiente |
| **users** | Source of Truth | Solo metadata sesión | NO sync completo | NO |
| **settings** | Source of Truth | Config básica local | Pull | Config admin only |
| **sales** | Source of Truth (post-sync) | Registro offline (UUID) | Push | SÍ — crítico |
| **sale_items** | Source of Truth (post-sync) | Detalle local | Push | SÍ — crítico |
| **payments** | Source of Truth (post-sync) | Pago local | Push | SÍ — crítico |
| **inventory_movements** | Source of Truth (post-sync) | Movimiento local | Push | SÍ — crítico |
| **cash_sessions** | Source of Truth | Sesión local (si offline) | Push | Parcial |
| **cash_movements** | Source of Truth | Movimiento local | Push | Parcial |
| **purchases** | Source of Truth | NO offline | Pull | NO |
| **suppliers** | Source of Truth | Mirror básico | Pull | NO |
| **customers** | Source of Truth | Mirror básico | Pull | NO |
| **sync_operations** | Registro de sync | Cola local | Bidireccional | SÍ — interna |
| **sync_cursors** | Cursor del servidor | Cursor local | Pull | SÍ — interna |
| **audit_logs** | Source of Truth | NO local | NO | NO |

### Resumen por Operación

**Catálogo (Pull-only offline):**
- products, categories, brands, units, product_barcodes, suppliers, customers

**Operaciones transaccionales (Push offline):**
- sales, sale_items, payments, inventory_movements, cash_movements

**Sesiones (Parcial offline):**
- cash_sessions — apertura offline posible, cierre requiere sync

**Solo online:**
- purchases, reports, user management, settings admin

## 4. Pagos Offline (DEC-OFF-001)

### Regla

**Solo efectivo offline.** Tarjeta y transferencia bloqueadas offline.

### Rationale

Tarjeta y transferencia requieren confirmación de proveedor de pagos en tiempo real. Sin Internet, no hay confirmación. Permitir pagos sin confirmación crearía riesgo de fraude y pérdida financiera.

### Implementación UI

```
Offline:
  [💵 Efectivo]     ← habilitado
  [💳 Tarjeta]      ← deshabilitado (gris), tooltip: "Solo con Internet"
  [📱 Transferencia] ← deshabilitado (gris), tooltip: "Solo con Internet"

Online:
  [💵 Efectivo]     ← habilitado
  [💳 Tarjeta]      ← habilitado
  [📱 Transferencia] ← habilitado
```

### Validación Server-Side

```php
// Sync push validation
if ($operation->payment_method !== 'cash' && $this->isOfflineSync($operation)) {
    return response()->json([
        'status' => 'conflict',
        'reason' => 'payment_method_not_allowed_offline',
    ], 409);
}
```

### Flujo

```
Offline → Cobrar → Solo efectivo disponible
  ↓
Monto recibido → Calcular cambio
  ↓
Confirmar → Venta guardada localmente
  ↓
Sync push → Servidor valida (cash only offline)
  ↓
Servidor acepta → SYNCED
```

## 5. Matriz de Capacidades

| Funcionalidad | Online | Offline | Requiere Sync | Notas |
|---------------|--------|---------|---------------|-------|
| Login | ✅ | ⚠️ Sesión previa | NO | Ver sección Auth |
| Consultar productos | ✅ | ✅ | NO (Pull periódico) | Catálogo local |
| Buscar producto | ✅ | ✅ | NO | SQLite search |
| Barcode lookup | ✅ | ✅ | NO | SQLite lookup |
| Crear producto | ✅ | ⚠️ Admin only | Push | Solo admin, push al sync |
| Editar producto | ✅ | ⚠️ Admin only | Push | Solo admin, push al sync |
| Modificar precio | ✅ | ⚠️ Admin only | Push | Solo admin |
| **Venta** | ✅ | ✅ | **Push obligatorio** | **CRÍTICO — offline funciona** |
| Cancelar venta | ✅ | ⚠️ Solo local sync'd | Push | Requiere sync previo |
| Consultar ventas | ✅ | ⚠️ Solo locales | Pull | Ventas offline visibles |
| Inventario (consulta) | ✅ | ✅ Stock local | Pull | Snapshot del catálogo |
| Ajuste inventario | ✅ | ❌ Admin only | NO offline | Requiere conexión |
| Compras | ✅ | ❌ | NO | Requiere conexión |
| Reportes | ✅ | ⚠️ Básicos | NO | Solo datos locales |
| Configuración | ✅ | ❌ Admin only | NO | Requiere conexión |
| Usuarios | ✅ | ❌ | NO | Requiere conexión |
| Caja (apertura) | ✅ | ✅ | Push | Puede abrir offline |
| Caja (cierre) | ✅ | ⚠️ Recomendado online | Push | Calcular con sync |

### Por Rol (DEC-OFF-005)

**Cajero offline:**
- ✅ Consultar productos
- ✅ Buscar
- ✅ Escanear código de barras
- ✅ Vender (CRÍTICO)
- ✅ Abrir caja
- ⚠️ Cerrar caja (funciona pero sync recomendado)
- ✅ Consultar ventas locales
- ✅ Consultar estado de sync

**Administrador:**
- Opera **online solamente**
- Crear/editar productos
- Modificar precios
- Gestionar categorías y marcas
- Ajustes de inventario
- Compras
- Gestión de usuarios
- Reportes globales

**Rationale:** Simplifica MVP. Las operaciones administrativas requieren datos frescos del servidor. No sobrearquitecturar.

## 7. Login Offline (DEC-OFF-002)

### Estrategia: Sesión Persistente con Token + Validación Periódica

**NO se guarda password.**
**Se guarda el token de Sanctum en localStorage.**
**Sesión offline válida hasta 7 días.**

#### Flujo Online (primera vez)

```
1. Cajero ingresa email + password
2. Servidor valida → retorna Sanctum token
3. Frontend guarda en localStorage:
   - auth_token: "1|abc..." (Sanctum plain text token)
   - auth_user: { id, name, email, role }
   - device_id: "uuid-generated-on-first-use"
   - session_granted_at: timestamp
4. Token se usa para todas las requests
```

#### Flujo Offline (sesión previa)

```
1. Cajero abre la app (sin Internet)
2. App detecta: auth_token existe en localStorage
3. App NO puede validar con servidor
4. App permite acceso con:
   - Token existe
   - session_granted_at < 7 días
   - device_id coincide
5. Cajero opera normalmente
6. Todas las operaciones se guardan localmente
7. Cuando online: health check valida token real
```

#### Seguridad Offline

| Concepto | Estrategia |
|----------|-----------|
| Password storage | **NUNCA** en localStorage. Solo token Sanctum |
| Token expiry | Token tiene vida en servidor. Offline se asume válido si < 7 días |
| Token revocation | Al detectar token revocado (401 en health check): cerrar sesión |
| Device binding | device_id generado una vez, guardado. No sensible |
| Session limit | 7 días máximo offline sin validación |
| Multi-device | Permitido — cada dispositivo tiene su propio device_id |
| Clock manipulation | session_granted_at se compara con timestamp del servidor al sync |
| Admin disabling | Si admin desactiva usuario → 401 en health check → cerrar sesión |
| Password change | Si usuario cambia password → token se invalida → cerrar sesión |
| Device loss | Ventas no sync se pierden. Admin puede ver device_id en auditoría |

#### States de Sesión

```
AUTHENTICATED_ONLINE:
  Token validado con servidor recientemente
  → Operación normal

AUTHENTICATED_OFFLINE:
  Token existe localmente, no se puede validar
  → Operación con restricciones (ver matriz)
  → Push pendiente

SESSION_EXPIRED:
  Token > 7 días sin validación
  → Requiere reconexión y re-login

TOKEN_REVOKED:
  Health check retorna 401
  → Cerrar sesión inmediatamente
  → Solicitar re-login
```

#### Eliminar Sesión

```
Logout normal:
  1. Llamar POST /api/v1/auth/logout (si online)
  2. Eliminar auth_token de localStorage
  3. Eliminar auth_user de localStorage
  4. NO eliminar catálogo local (persiste)
  5. NO eliminar sync_queue (pendiente)

Logout forzado (token revocado):
  1. Eliminar auth_token
  2. Eliminar auth_user
  3. Mantener catálogo (read-only)
  4. Mantener sync_queue (re-login la procesará)
```

## 6. Product Catalog Offline

### Initial Sync

```
Login online
  → GET /api/v1/sync/catalog (full)
  → Respuesta: categories, brands, units, products (paginados)
  → Guardar en SQLite
  → Guardar sync_cursor
  → Marcar: catalog_synced = true
  → App lista para offline
```

**Si initial sync falla:**
- Mostrar error al usuario
- NO permitir operar offline (catálogo vacío)
- Reintentar automáticamente al detectar conexión
- Spinner: "Descargando catálogo..."

### Incremental Sync (Pull)

```
Cada 5 minutos (online):
  1. GET /api/v1/sync/pull?cursor={last_cursor}
  2. Recibir cambios desde último cursor
  3. Aplicar al SQLite local
  4. Actualizar cursor
  5. Si has_more: repetir
```

### Barcode Lookup Offline

```
Scanner → código detectado
  → SQLite: SELECT * FROM products
             JOIN product_barcodes ON ...
             WHERE code = ?
             AND is_active = 1
  → Si encontrado: return product
  → Si no: "Producto no encontrado localmente"
  → NO llamar al servidor (offline)
```

### Search Offline

```
Búsqueda de productos
  → SQLite: SELECT * FROM products
            WHERE is_active = 1
            AND (LOWER(name) LIKE ?
                 OR LOWER(sku) LIKE ?)
  → LIMIT 50
  → Return results
```

## 7. Sincronización

### Protocolo: Push-Only con Pull de Catálogo

**El cliente hace PUSH de operaciones. El servidor hace PULL de catálogo.**

```
┌──────────────┐                         ┌──────────────┐
│   LOCAL       │                         │   SERVIDOR    │
│               │                         │               │
│  sync_queue   │ ──PUSH (operaciones)──► │ sync_operations│
│               │                         │               │
│  SQLite       │ ◄──PULL (catálogo)──── │ PostgreSQL    │
│  (catálogo)   │                         │               │
└──────────────┘                         └──────────────┘
```

### Endpoints

| Endpoint | Método | Dirección | Descripción |
|----------|--------|-----------|-------------|
| `/api/v1/sync/push` | POST | Local → Server | Enviar operaciones pendientes |
| `/api/v1/sync/pull` | GET | Server → Local | Obtener cambios de catálogo |
| `/api/v1/sync/status` | GET | Server → Local | Health check + estado |
| `/api/v1/sync/ack` | POST | Local → Server | Confirmar receipt de pull |

### Push (Operaciones Offline)

```
POST /api/v1/sync/push

Request:
{
  "operations": [
    {
      "id": "uuid-operation-001",      // UUID local (idempotency key)
      "entity_type": "sale",
      "operation": "create",
      "payload": {
        "id": "uuid-venta-001",         // UUID de la venta
        "device_id": "device-uuid",
        "user_id": 1,
        "subtotal": 56.00,
        "total": 56.00,
        "status": "completed",
        "created_at_local": "2025-01-15T10:30:00Z",
        "items": [...],
        "payments": [...]
      }
    }
  ]
}

Response 200:
{
  "status": "ok",
  "processed": 1,
  "results": [
    {
      "id": "uuid-operation-001",
      "status": "synced",
      "server_id": 1234,
      "synced_at": "2025-01-15T10:30:05Z"
    }
  ]
}

Response 409 (conflicto):
{
  "status": "partial",
  "results": [
    {
      "id": "uuid-operation-001",
      "status": "conflict",
      "reason": "insufficient_stock",
      "server_state": { "stock": 2 },
      "resolution_required": true
    }
  ]
}
```

### Pull (Catálogo)

```
GET /api/v1/sync/pull?cursor=2025-01-15T10:00:00Z

Response 200:
{
  "status": "ok",
  "changes": [
    {
      "entity_type": "product",
      "operation": "update",
      "entity_id": "uuid-producto-001",
      "payload": { "name": "Coca-Cola 600ml", "sale_price": 22.00 },
      "updated_at": "2025-01-15T10:15:00Z"
    }
  ],
  "next_cursor": "2025-01-15T10:15:00Z",
  "has_more": false
}
```

### Status (Health Check)

```
GET /api/v1/sync/status

Response 200:
{
  "status": "ok",
  "server_time": "2025-01-15T10:30:00Z",
  "catalog_version": 1234,
  "pending_push": 5,
  "last_sync": "2025-01-15T10:25:00Z"
}

Response 401:
{
  "message": "Unauthenticated"
}
→ Token expirado/revocado → cerrar sesión
```

## 8. Cursor / Sync Version

### Estrategia: Monotonic Sequence + Timestamp

**NO depender solo de `updated_at`.**

Usar un **monotonic sequence** (número creciente garantizado) como cursor principal.

#### En PostgreSQL

```sql
-- Tabla sync_cursors
CREATE TABLE sync_cursors (
    id BIGSERIAL PRIMARY KEY,
    business_id BIGINT NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    last_cursor BIGINT NOT NULL,  -- monotonic sequence
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Cada entidad tiene un sequence
ALTER TABLE products ADD COLUMN sync_version BIGINT DEFAULT 0;
```

#### Flujo

```
1. Servidor tiene sync_version = 1234 para products
2. Producto se actualiza → sync_version = 1235
3. Cliente pide: GET /sync/pull?cursor=1234
4. Servidor retorna cambios con sync_version > 1234
5. Cliente guarda cursor = 1235
6. Próxima sync: GET /sync/pull?cursor=1235
```

#### Por qué monotonic sequence

- `updated_at` puede perder cambios si dos updates ocurren en el mismo segundo
- `sync_version` es un contador creciente garantizado
- Más simple que ULID para cursor
- Más robusto que timestamp puro

#### En SQLite local

```sql
-- Tabla app_state
CREATE TABLE app_state (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

-- Almacena:
-- sync_cursor_products = "1234"
-- sync_cursor_categories = "567"
-- catalog_synced = "true"
-- last_health_check = "2025-01-15T10:30:00Z"
-- device_id = "uuid-device-001"
```

## 9. Idempotency

### Mecanismo: UUID como Idempotency Key

Cada operación local tiene un **UUID único** que actúa como idempotency key.

```
sync_operation.id = uuid-generado-localmente
sale.id = uuid-generado-localmente
```

### Flujo

```
1. Venta offline crea UUID = "abc-123"
2. Venta se guarda en SQLite con id = "abc-123"
3. Se agrega a sync_queue: operation_id = "abc-123"
4. Push al servidor: { id: "abc-123", ... }
5. Servidor verifica: ¿ya existe operación "abc-123"?
   - NO: procesar, guardar, retornar "synced"
   - SÍ: retornar "already processed" (no duplica)
```

### En PostgreSQL

```sql
CREATE TABLE sync_operations (
    id BIGSERIAL PRIMARY KEY,
    local_id UUID NOT NULL UNIQUE,  -- idempotency key
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(100) NOT NULL,
    operation VARCHAR(20) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    synced_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_sync_local_id ON sync_operations(local_id);
```

### Garantía

**Una operación con UUID X siempre produce exactamente un resultado en el servidor.**

Si el cliente envía la misma operación 10 veces (timeout, retry, crash), el servidor:
- Procesa la primera vez
- Retorna el resultado缓存ado las siguientes veces
- **NUNCA crea duplicados**

## 10. Ventas Offline

### Estructura de Venta Offline

```typescript
interface OfflineSale {
  // Identificación
  id: string              // UUID v7 (HasUuids)
  device_id: string       // Identificador del dispositivo
  user_id: number         // ID del cajero

  // Sesión de caja
  cash_session_id: number | null

  // Totales
  subtotal: number
  discount: number
  tax: number
  total: number

  // Estado
  status: 'completed' | 'cancelled'
  sync_status: 'pending' | 'syncing' | 'synced' | 'conflict'

  // Timestamps
  created_at_local: string   // Hora del dispositivo
  created_at_server: string | null  // Hora del servidor (post-sync)
  synced_at: string | null

  // Items
  items: OfflineSaleItem[]

  // Pagos
  payments: OfflinePayment[]
}

interface OfflineSaleItem {
  id: number              // Auto-increment local
  sale_id: string         // UUID de la venta
  product_id: string      // UUID del producto
  quantity: number
  unit_price: number      // Precio al momento de la venta
  discount: number
  total: number
}

interface OfflinePayment {
  id: number              // Auto-increment local
  sale_id: string
  method: 'cash' | 'card' | 'transfer' | 'other'
  amount: number
  reference: string | null
}
```

### Flujo de Venta Offline

```
1. Cajero agrega productos al carrito
2. Cajero presiona "Cobrar"
3. Selecciona método de pago
4. Sistema genera:
   - sale.id = UUID v7
   - sale.sync_status = 'pending'
   - sale.created_at_local = new Date().toISOString()
5. Guarda en SQLite:
   - INSERT INTO sales (...)
   - INSERT INTO sale_items (...)
   - INSERT INTO payments (...)
   - INSERT INTO inventory_movements (type='sale', quantity=-N)
   - UPDATE products SET stock = stock - N
   - INSERT INTO sync_queue (entity_type='sale', entity_id=UUID)
6. Muestra ticket
7. Cuando online: push vende al servidor
```

### Ticket Offline

```
┌─────────────────────────┐
│    PRO GATEWAY POS      │
│   Ticket de Venta       │
│                         │
│  Fecha: 2025-01-15 10:30│
│  Cajero: María          │
│  # Venta: abc-123       │
│                         │
│  Coca-Cola 600ml   x2   │
│  $18.00 c/u      $36.00│
│  Sabritas 45g     x1   │
│  $20.00 c/u      $20.00│
│                         │
│  Subtotal:        $56.00│
│  Total:           $56.00│
│                         │
│  Pago: Efectivo   $60.00│
│  Cambio:           $4.00│
│                         │
│  ⚠️ Venta offline      │
│  Se sincronizará        │
│  cuando haya Internet   │
└─────────────────────────┘
```

## 11. Stock Offline (DEC-OFF-004)

### Estrategia: Stock como Snapshot con Movimientos

**El campo `stock` en products es un SNAPSHOT.**
**Los `inventory_movements` son el LEDGER (historial completo).**

### Un Solo Dispositivo POS

**MVP: UN solo dispositivo POS.**

Esto reduce el riesgo de conflicto de stock a casi cero:
- Solo hay un punto de venta
- El admin modifica stock esporádicamente (compras, ajustes)
- La ventana de conflicto es muy pequeña

**Escenario de conflicto (raro):**
```
Server stock = 5
Admin hace ajuste: stock = 3 (offline o online)
POS offline: vende 2 (stock local parecía 5, ahora 3)
Sync push: servidor tiene stock = 3, venta pide 2
Servidor verifica: 3 >= 2 → OK
Servidor procesa: stock = 3 - 2 = 1
```

**Escenario de conflicto (muy raro):**
```
Server stock = 5
POS offline: vende 3 (stock local = 7 → 4)
Mientras offline: admin ajusta stock = 1 (otro movimiento)
Server stock = 1
Sync push: venta pide 3
Servidor: 1 < 3 → CONFLICT
```

**Resolución:**
- Venta local se conserva (no se borra)
- sync_status = 'conflict'
- Admin notificado
- Admin decide: ajustar stock o cancelar venta

### Flujo de Stock Offline

```
Estado inicial (post catálogo sync):
  products.stock = 10

Venta offline de 3:
  1. INSERT INTO inventory_movements (type='sale', quantity=-3)
  2. UPDATE products SET stock = stock - 3 → stock = 7
  3. Stock local = 7

Cuando sincronice la venta offline:
  Servidor recibe: venta con quantity=3
  Servidor verifica: ¿stock suficiente?
    stock_actual = 10, necesita 3 → SÍ
  Servidor procesa:
    - Crea venta
    - stock = 10 - 3 = 7
    - Confirma al cliente

  Cliente actualiza: stock = 7
```

### Manejo de Stock Insuficiente

```
Servidor stock = 2
Venta offline pide 3

Servidor responde:
{
  "status": "conflict",
  "results": [{
    "id": "uuid-001",
    "status": "conflict",
    "reason": "insufficient_stock",
    "server_state": { "stock": 2 },
    "requested": { "quantity": 3 }
  }]
}

Acción del cliente:
  1. Marcar sync_status = 'conflict'
  2. Notificar al usuario
  3. NO rechazar la venta local (ya se realizó)
  4. Admin decide: ajustar stock, cancelar venta, etc.
```

### Reglas de Stock

1. **El stock NUNCA baja de cero localmente** — si el producto tiene stock=5, una venta de 3 deja stock=2
2. **El stock se actualiza al momento de la venta**, no al sync
3. **En conflicto de stock**, el servidor notifica pero NO borra la venta
4. **La fuente de verdad** siempre es PostgreSQL después del sync
5. **Un solo dispositivo POS** reduce significativamente los conflictos de stock
6. **NUNCA perder una venta** — la venta siempre se conserva localmente

## 12. Conflictos (DEC-OFF-003)

**Ver `docs/architecture/conflict-resolution.md` para la matriz completa por entidad.**

### Resumen de Reglas

| Tipo de Entidad | Estrategia |
|----------------|-----------|
| **Sales, SaleItems, Payments** | NEVER overwrite — inmutables post-creación |
| **InventoryMovements, CashMovements** | NEVER overwrite — append-only |
| **is_active, status, roles** | Server wins — seguridad tiene prioridad |
| **name (unique constraints)** | Server wins — integridad referencial |
| **description, min_stock, is_quick** | Last Write Wins — bajo riesgo |

### Tipos de Conflicto

| Tipo | Detección | Resolución | Acción Usuario |
|------|-----------|------------|----------------|
| **Venta duplicada** | UUID idempotency | Servidor ignora segundo envío | Ninguna |
| **Stock insuficiente** | Servidor verifica stock | Rechazar sync, marcar CONFLICT | Admin ajusta |
| **Producto editado** | sync_version conflict | Ver matriz por campo | Ninguna |
| **Categoría eliminada** | FK check | Rechazar, categoría tiene productos | Admin decide |
| **Caja cerrada** | status check | Rechazar sync de venta a caja cerrada | Reasignar |

### Para una Pequeña Abarrotera

**La mayoría de conflictos NO ocurrirán** porque:
- Un solo dispositivo POS
- Pocos usuarios (2-3)
- Internet inestable, no concurrente
- Catálogo cambia poco

**Los conflictos que SÍ pueden ocurrir:**
- Stock insuficiente (raro pero posible si hay 2+ dispositivos)
- Token expirado (común cuando Internet regresa)

## 13. Stock como Ledger

### Tabla inventory_movements

```sql
CREATE TABLE inventory_movements (
    id UUID PRIMARY KEY,            -- UUID v7
    product_id UUID NOT NULL,       -- FK a products
    type VARCHAR(20) NOT NULL,      -- purchase, sale, return, damage, adjustment, entry, exit
    quantity INTEGER NOT NULL,      -- + entrada, - salida
    reference_type VARCHAR(50),     -- Tipo de referencia (sale, purchase, etc.)
    reference_id VARCHAR(100),      -- ID de la referencia
    user_id BIGINT NOT NULL,        -- Quien hizo el movimiento
    notes TEXT,                     -- Motivo/notas
    created_at TIMESTAMP DEFAULT NOW()
);
```

### Tipos de Movimiento

| Tipo | Signo | Descripción | Generado por |
|------|-------|-------------|-------------|
| `purchase` | + | Compra a proveedor | Sync de compra |
| `sale` | - | Venta a cliente | Venta offline/online |
| `return` | + | Devolución de cliente | Devolución |
| `damage` | - | Merma/daño | Ajuste admin |
| `adjustment` | +/- | Ajuste de inventario | Ajuste admin |
| `entry` | + | Entrada diversa | Admin |
| `exit` | - | Salida diversa | Admin |

### Stock como Materialized View

```sql
-- Stock actual = suma de movimientos
-- NOT como campo estático en products
-- pero mantenemos snapshot para performance

-- En PostgreSQL:
-- stock en products es un SNAPSHOT
-- Se actualiza con cada movimiento
-- Los movements son el LEDGER verdadero

-- Verificación:
SELECT product_id, SUM(quantity) as computed_stock
FROM inventory_movements
GROUP BY product_id;
-- Debe coincidir con products.stock
```

### Por qué Ambos

- **`products.stock`**: Snapshot rápido para lectura (POS necesita velocidad)
- **`inventory_movements`**: Ledger completo para auditoría e integridad
- **Reconciliación**: Periodicamente comparar snapshot vs ledger
- **Offline**: El snapshot se actualiza localmente, el ledger se registra localmente

## 14. Clocks

### Timestamps por Entidad

Cada entidad tiene dos sets de timestamps:

| Timestamp | Generado por | Uso |
|-----------|-------------|-----|
| `created_at_local` | Dispositivo | Cuándo ocurrió localmente |
| `created_at_server` | Servidor | Cuándo se registró en el servidor |
| `updated_at_local` | Dispositivo | Última edición local |
| `updated_at_server` | Servidor | Última edición en servidor |

### Reglas

1. **Para auditoría**: `created_at_server` tiene prioridad
2. **Para ordenamiento**: `created_at_local` se usa offline, `created_at_server` online
3. **Para sync**: `updated_at_server` es la fuente de verdad
4. **Nunca confiar** en el reloj del dispositivo para datos del servidor
5. **El servidor asigna** timestamps al procesar sync

### En la Práctica

```
Venta offline:
  created_at_local = 2025-01-15T10:30:00Z (dispositivo)
  created_at_server = null (esperando sync)

Post sync:
  created_at_server = 2025-01-15T10:30:05Z (servidor)
  Ambos se conservan para trazabilidad
```

## 15. Device Identity

### Estrategia: UUID Generado por la App

Cada dispositivo genera un `device_id` UUID único la primera vez que abre la app.

```typescript
function getDeviceId(): string {
  const stored = localStorage.getItem('device_id')
  if (stored) return stored

  const deviceId = crypto.randomUUID()
  localStorage.setItem('device_id', deviceId)
  return deviceId
}
```

### Características

| Aspecto | Estrategia |
|---------|-----------|
| Generación | `crypto.randomUUID()` en primer uso |
| Persistencia | `localStorage` — sobrevive reinicios de app |
| Estabilidad | Una vez generado, NO cambia |
| Sensibilidad | NO es datos sensibles (es solo un identificador) |
| Longitud | 36 caracteres (UUID format) |
| Uso | Se envía en cada operación push |

### NO Usar

- ❌ IP address (cambia)
- ❌ User Agent (cambia con updates)
- ❌ MAC address (no accesible desde navegador)
- ❌ Fingerprinting (complejo, innecesario)
- ❌ Session ID (cambia)

### Uso del Device ID

```
Cada operación push incluye:
{
  "device_id": "uuid-device-001",
  ...
}

Servidor puede:
- Rastrear qué dispositivo generó qué venta
- Detectar si un dispositivo tiene problemas de sync
- Auditar acciones por dispositivo
- Limitar un solo POS activo por dispositivo (si se desea)
```

## 16. Sync Queue

### Estructura Local (SQLite)

```sql
CREATE TABLE sync_queue (
    id TEXT PRIMARY KEY,            -- UUID local (idempotency key)
    entity_type TEXT NOT NULL,      -- 'sale', 'product', 'cash_session', etc.
    entity_id TEXT NOT NULL,        -- UUID de la entidad
    operation TEXT NOT NULL,        -- 'create', 'update', 'delete'
    payload TEXT NOT NULL,          -- JSON serializado
    status TEXT DEFAULT 'pending',  -- pending, syncing, synced, failed, conflict
    attempts INTEGER DEFAULT 0,
    last_attempt_at TEXT,
    error_code TEXT,
    error_message TEXT,
    created_at TEXT NOT NULL
);
```

### Estados

```
┌─────────┐    push     ┌─────────┐   OK    ┌─────────┐
│ PENDING │───────────►│ SYNCING │───────►│ SYNCED  │
└─────────┘            └─────────┘         └─────────┘
                          │    │
                          │    │ error
                          │    ▼
                          │  ┌─────────┐
                          │  │ FAILED  │
                          │  └─────────┘
                          │       │
                          │       │ max attempts (10)
                          │       ▼
                          │  ┌─────────┐
                          │  │ DEAD    │
                          │  └─────────┘
                          │
                          │ 409 conflict
                          ▼
                     ┌─────────┐
                     │ CONFLICT│
                     └─────────┘
```

### Reglas

- **PENDING**: Esperando sync. Se procesa en orden FIFO
- **SYNCING**: Siendo enviada. Timeout: 30 segundos
- **SYNCED**: Confirmada. Se conserva 7 días para referencia, luego se limpia
- **FAILED**: Error de red. Se reintentar con backoff
- **DEAD**: > 10 intentos. Requiere intervención manual
- **CONFLICT**: Conflicto detectado. Requiere resolución

### Límites

| Parámetro | Valor | Razón |
|-----------|-------|-------|
| Max attempts | 10 | Evitar loops infinitos |
| Batch size | 20 operaciones por push | Evitar payloads enormes |
| Max payload | 1 MB por operación | Límite práctico |
| TTL synced | 7 días | Limpiar espacio |
| Max queue | 1000 operaciones | Alertar al admin |

## 17. Retries

### Backoff Exponencial

```
Intento 1: esperar 1s
Intento 2: esperar 2s
Intento 3: esperar 4s
Intento 4: esperar 8s
Intento 5: esperar 16s
Intento 6: esperar 32s
Intento 7: esperar 60s (máximo)
Intento 8+: esperar 60s
```

### Límite

- **10 intentos máximo**
- Después de 10: marcar como `DEAD`
- Requiere intervención manual (botón "Reintentar")

### Errores que SÍ reintentan

- Timeout de red
- Error 500 (server error)
- Error de conexión

### Errores que NO reintentan

- Error 401 (token expirado) → cerrar sesión
- Error 409 (conflicto) → marcar CONFLICT
- Error 422 (validación) → marcar FAILED, log
- Error 403 (prohibido) → marcar FAILED, log

### Manual Retry

```
Usuario ve: "5 ventas pendientes de sync"
Botón: "Reintentar ahora"
  → Reintentar todas las FAILED/DEAD
  → Resetear attempts a 0
  → Reintentar con backoff normal
```

## 18. Crash Recovery

### Escenario 1: Crash después de venta, antes de sync

```
1. Venta completada en SQLite
2. sync_queue tiene la operación como PENDING
3. Browser crash
4. Usuario reabre la app
5. SQLite restaurada desde OPFS (persiste)
6. sync_queue restaurada
7. Venta sigue ahí, PENDING
8. Cuando online: sync la procesa
→ DATOS SEGUROS
```

### Escenario 2: Venta enviada, respuesta perdida

```
1. Venta enviada al servidor
2. Servidor procesa exitosamente
3. Respuesta se pierde (timeout, network)
4. Cliente no sabe si se procesó
5. Cliente reenvía la misma operación (UUID idempotency)
6. Servidor detecta: "ya procesado"
7. Servidor retorna: "already processed, here's the result"
8. Cliente marca como SYNCED
→ SIN DUPLICADOS (idempotencia)
```

### Escenario 3: Crash durante sync

```
1. Sync en progreso (3 de 5 operaciones enviadas)
2. Browser crash
3. Operaciones 1-3: SYNCED en servidor
4. Operaciones 4-5: PENDING en local
5. Reabrir app: continuar desde operación 4
→ CONTINUACIÓN AUTOMÁTICA
```

### Escenario 4: OPFS corrupto

```
1. SQLite no se puede abrir
2. App detecta error
3. Opciones:
   a. Full resync (si online)
   b. Modo solo lectura con caché (si offline)
   c. Error al usuario (si no hay solución)
→ RECUPERACIÓN GRACEFUL
```

## 19. PWA

### Service Worker

```
┌─────────────────────────────────────────┐
│           SERVICE WORKER                 │
│                                          │
│  Cache Strategy:                         │
│  ┌────────────────────────────────────┐ │
│  │  App Shell (HTML, CSS, JS)         │ │
│  │  → Cache-First                      │ │
│  │  → Sobrevive reinicios             │ │
│  └────────────────────────────────────┘ │
│                                          │
│  ┌────────────────────────────────────┐ │
│  │  API Responses                     │ │
│  │  → Network-First                   │ │
│  │  → Fallback a caché si offline     │ │
│  └────────────────────────────────────┘ │
│                                          │
│  ┌────────────────────────────────────┐ │
│  │  SQLite WASM + Assets              │ │
│  │  → Cache-First                     │ │
│  │  → ~1MB, cachea una vez           │ │
│  └────────────────────────────────────┘ │
│                                          │
│  ┌────────────────────────────────────┐ │
│  │  NO cachear:                       │ │
│  │  • Auth responses                  │ │
│  │  • Sync push/pull                  │ │
│  │  • Datos sensibles                 │ │
│  └────────────────────────────────────┘ │
│                                          │
└─────────────────────────────────────────┘
```

### App Shell

```
Cache-First para:
  / (index.html)
  /assets/*.js
  /assets/*.css
  /manifest.json
  /sql-wasm.wasm

Network-First para:
  /api/v1/*
  (fallback a caché si offline)

NO cachear:
  /api/v1/auth/*
  /api/v1/sync/*
```

### Web App Manifest

```json
{
  "name": "PRO GATEWAY POS",
  "short_name": "POS",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#2563eb",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

## 20. OPFS

### Browser Support (2025)

| Browser | OPFS Support | SQLite WASM | Notas |
|---------|-------------|-------------|-------|
| Chrome 102+ | ✅ | ✅ | Soporte completo |
| Edge 102+ | ✅ | ✅ | Soporte completo |
| Firefox 111+ | ✅ | ✅ | Soporte completo |
| Safari iOS | ❌ | ⚠️ Memory-only | Fallback a IndexedDB |
| Safari macOS | ❌ | ⚠️ Memory-only | Fallback a IndexedDB |
| Android Chrome | ✅ | ✅ | Soporte completo |
| Samsung Internet | ✅ | ✅ | Soporte completo |

### Persistencia

| Aspecto | Comportamiento |
|---------|---------------|
| Reinicio navegador | ✅ Datos persisten |
| Cerrar pestaña | ✅ Datos persisten |
| Clear cache del navegador | ⚠️ OPFS NO se borra (es separate) |
| Uninstall PWA | ⚠️ Datos se pierden |
| Private browsing | ❌ NO persiste |
| Storage quota | ~50% del disco disponible |
| Multiple tabs | ⚠️ Coordinación necesaria |

### Worker Requirements

```
SQLite WASM + OPFS requiere:
  1. SharedWorker o DedicatedWorker para acceso OPFS
  2. Main thread NO puede acceder OPFS directamente
  3. Comunicación vía postMessage

Arquitectura:
  Main Thread (Vue)
    ↕ postMessage
  Worker Thread (SQLite + OPFS)
```

### Detección de Capabilities

```typescript
async function detectStorageCapabilities(): Promise<'opfs' | 'indexeddb' | 'memory'> {
  // Test OPFS
  if (typeof navigator.storage !== 'undefined' &&
      typeof navigator.storage.getDirectory === 'function') {
    try {
      const root = await navigator.storage.getDirectory()
      await root.getFileHandle('test-capability', { create: true })
      await root.removeEntry('test-capability')
      return 'opfs'
    } catch {
      // OPFS no funcional
    }
  }

  // Test IndexedDB
  if (typeof indexedDB !== 'undefined') {
    return 'indexeddb'
  }

  // Fallback: memory only (no persist)
  return 'memory'
}
```

## 21. Multiple Tabs

### Estrategia: Single-Tab Policy (Recomendado)

Para una pequeña abarrotera, **restringir POS a una sola pestaña por dispositivo.**

### Implementación

```typescript
// Al abrir la app
const lock = await navigator.locks.request('pos-session', async () => {
  // Si otro tab ya tiene el lock, este request espera
  // Si el otro tab cierra, este toma el lock
  return 'granted'
})

// Alternativa: BroadcastChannel
const channel = new BroadcastChannel('pos-sync')
channel.postMessage({ type: 'TAB_OPEN', deviceId })

// Si se recibe TAB_OPEN de otro tab:
// Mostrar aviso: "POS ya está abierto en otra pestaña"
```

### Reglas

1. **Una sola pestaña POS activa** por dispositivo
2. **Otras pestañas**: solo lectura (reportes, inventario)
3. **Al cerrar** la pestaña POS: liberar lock
4. **Conflictos de SQLite**: prevenidos por OPFS file locking + single tab

### Multi-Tab Coordination (si se necesita en futuro)

```
Tab 1 (POS):
  → Tiene el lock de SQLite
  → Escribe ventas
  → Lee catálogo

Tab 2 (Reportes):
  → NO tiene el lock
  → Lee datos via BroadcastChannel
  → NO escribe

Comunicación:
  BroadcastChannel('pos-events')
    → sale_created
    → stock_updated
    → sync_completed
```

## 22. Data Security

### Datos Almacenados Localmente

| Dato | Sensible | Acción |
|------|----------|--------|
| auth_token | ⚠️ SÍ | Limpiar al logout |
| auth_user | NO | Solo id, name, email, role |
| device_id | NO | Identificador anónimo |
| products (catálogo) | NO | Datos públicos del negocio |
| sales (offline) | ⚠️ Parcial | Montos, no datos personales |
| sync_queue | NO | Operaciones pendientes |
| app_state | NO | Metadatos de sync |

### NO Almacenar Localmente

- ❌ Passwords (nunca)
- ❌ API keys del servidor
- ❌ Secret keys
- ❌ Datos de otros negocios
- ❌ Tokens de otros usuarios

### Al Cerrar Sesión

```typescript
async function logout() {
  // 1. Notificar al servidor (si online)
  await api.post('/auth/logout')

  // 2. Limpiar datos de sesión
  localStorage.removeItem('auth_token')
  localStorage.removeItem('auth_user')

  // 3. NO limpiar:
  //    - device_id (persiste)
  //    - catálogo local (persiste, read-only)
  //    - sync_queue (pendiente)

  // 4. SQLite: marcar sesión como cerrada
  //    (ventas siguen ahí para sync futuro)
}
```

### Al Resetear Dispositivo

```
1. Todos los datos locales se pierden
2. El servidor conserva:
   - Todas las ventas ya sincronizadas
   - Todo el catálogo
   - Todas las operaciones de sync
3. Al重新登录:
   - Full resync descarga catálogo
   - Ventas no sincronizadas se pierden (raro)
```

## 23. Backup / Recovery

### Backup del Servidor

```
PostgreSQL se respalda diariamente (backup server-side).
Las ventas sincronizadas están seguras en el servidor.
El catálogo está en el servidor.
```

### Backup del Dispositivo

```
NO hay backup automático del dispositivo.
Si el dispositivo se pierde/borra:
  - Ventas ya sincronizadas: SEGURAS en servidor
  - Ventas NO sincronizadas: SE PIERDEN
  - Catálogo: se re-descarga con full resync

Mitigación:
  - Sync automático frecuente
  - Ventas offline se sync tan pronto como sea posible
  - Notificar al usuario si hay ventas pendientes de sync
```

### Full Resync

**Cuándo:**
- SQLite corrupta
- Sync cursor inválido
- Versión incompatible del schema
- Dispositivo nuevo
- Usuario lo solicita

**Flujo:**
```
1. Eliminar todos los datos locales (excepto device_id)
2. Eliminar sync_queue
3. Descargar catálogo completo del servidor
4. Reconstruir SQLite con schema correcto
5. Guardar sync_cursor = 0
6. Incremental sync desde el principio
```

## 24. Initial Sync

### Flujo Completo

```
┌─────────────┐
│ Login online │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Detectar si  │
│ catálogo     │
│ local existe │
└──────┬──────┘
       │
   ┌───┴───┐
   │       │
   ▼       ▼
EXISTE  NO EXISTE
   │       │
   │       ▼
   │  ┌─────────────┐
   │  │ Full Catalog │
   │  │ Download     │
   │  └──────┬──────┘
   │         │
   ▼         ▼
┌─────────────┐
│ Incremental  │
│ Pull         │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ App lista    │
│ para offline │
└─────────────┘
```

### Si Initial Sync Falla

```
1. Mostrar error: "No se pudo descargar el catálogo"
2. Mostrar botón: "Reintentar"
3. NO permitir operar offline (catálogo vacío = no se puede vender)
4. Reintentar automáticamente al detectar conexión
5. Timeout: 30 segundos por intento
6. Max retries: 5
7. Si falla 5 veces: mostrar "Contactar soporte"
```

## 25. Incremental Sync

### Tipos de Sync

| Tipo | Cuándo | Qué hace |
|------|--------|----------|
| **Initial** | Primera vez / Full resync | Descarga todo el catálogo |
| **Incremental** | Cada 5 min (online) | Descarga cambios desde cursor |
| **Push** | Cuando hay operaciones pendientes | Envía ventas offline al servidor |
| **Full Resync** | Error de schema / corrupción | Borra todo y re-descarga |

### Incremental Pull

```
1. Leer sync_cursor local
2. GET /api/v1/sync/pull?cursor={cursor}
3. Para cada cambio recibido:
   a. Si entity_type = 'product': UPDATE/INSERT/DELETE en SQLite
   b. Si entity_type = 'category': UPDATE/INSERT/DELETE en SQLite
   c. etc.
4. Actualizar sync_cursor local
5. Si has_more: repetir desde paso 2
6. Notificar a la UI de cambios
```

### Full Resync

```
1. Confirmar con usuario: "Esto borrará los datos locales no sincronizados"
2. Eliminar todas las tablas de SQLite (excepto app_state)
3. Resetear sync_cursor = 0
4. Ejecutar initial sync
5. Re-creando schema si es necesario
```

## 26. Versionado de Schema Local

### Migraciones Locales SQLite

```sql
-- Tabla de versiones
CREATE TABLE schema_version (
    version INTEGER PRIMARY KEY,
    applied_at TEXT NOT NULL
);

-- Versión actual: 1
INSERT INTO schema_version (version, applied_at)
VALUES (1, datetime('now'));
```

### Migraciones

```typescript
const LOCAL_MIGRATIONS = [
  {
    version: 1,
    up: `
      CREATE TABLE products (...);
      CREATE TABLE categories (...);
      CREATE TABLE product_barcodes (...);
      CREATE TABLE sync_queue (...);
      CREATE TABLE app_state (...);
    `
  },
  {
    version: 2,
    up: `
      ALTER TABLE products ADD COLUMN is_quick INTEGER DEFAULT 0;
    `
  }
]

async function migrateLocalDb(db: Database) {
  const currentVersion = await getCurrentVersion(db)

  for (const migration of LOCAL_MIGRATIONS) {
    if (migration.version > currentVersion) {
      await db.exec(migration.up)
      await setVersion(db, migration.version)
    }
  }
}
```

### Compatibilidad

- Si la versión local es menor que la del servidor → full resync
- Si la versión local es mayor → error (app desactualizada)
- Si son iguales → incremental sync normal

## 27. Compatibility

### Mínimo Soportado

| Browser | Versión Mínima | Storage | Notas |
|---------|---------------|---------|-------|
| Chrome | 102+ | OPFS ✅ | Recomendado |
| Edge | 102+ | OPFS ✅ | Recomendado |
| Firefox | 111+ | OPFS ✅ | Recomendado |
| Safari macOS | 16+ | IndexedDB | Fallback funcional |
| Safari iOS | 16+ | IndexedDB | Fallback funcional |
| Android Chrome | 102+ | OPFS ✅ | Recomendado |
| Samsung Internet | 20+ | OPFS ✅ | Recomendado |

### Detección

```typescript
const isSupported = (() => {
  // Check for basic PWA support
  if (!('serviceWorker' in navigator)) return false
  if (!('localStorage' in window)) return false
  // Check for SQLite WASM dependencies
  if (typeof WebAssembly === 'undefined') return false
  return true
})()
```

### Degración

```
Si OPFS no disponible:
  → IndexedDB con Dexie.js
  → Misma interface
  → Performance menor (pero funcional)
  → advertencia en logs

Si WebAssembly no disponible:
  → App NO funciona
  → Mostrar: "Navegador no soportado"

Si service worker no disponible:
  → App funciona sin offline
  → Modo online-only
  → Aviso al usuario
```

## 28. Observabilidad

### Logs Locales

```typescript
interface SyncLog {
  timestamp: string
  event: 'sync_started' | 'sync_completed' | 'sync_failed'
         | 'operation_pushed' | 'operation_failed'
         | 'conflict_detected' | 'full_resync'
  details: Record<string, any>
  level: 'info' | 'warn' | 'error'
}
```

### Eventos

| Evento | Nivel | Descripción |
|--------|-------|-------------|
| `sync_started` | info | Sync iniciada |
| `sync_completed` | info | Sync completada exitosamente |
| `sync_failed` | error | Sync falló |
| `operation_pushed` | info | Operación enviada al servidor |
| `operation_failed` | error | Operación falló |
| `conflict_detected` | warn | Conflicto detectado |
| `full_resync` | warn | Full resync iniciada |
| `storage_low` | warn | Storage > 80% |
| `token_expired` | error | Token expirado detectado |

### Storage

```
Logs se guardan en:
  - IndexedDB: tabla sync_logs
  - Últimos 500 eventos
  - Auto-limpieza: > 500 → eliminar los más antiguos

NO guardar:
  - Passwords
  - Tokens completos
  - Datos de otros usuarios
```

## 29. Performance

### Límites

| Métrica | Límite | Razón |
|---------|--------|-------|
| Productos | 10,000 | Abarrotera pequeña, ~1000 es realista |
| Sync batch | 20 operaciones | Evitar payloads grandes |
| Payload máximo | 1 MB | Límite práctico |
| Búsqueda | < 100ms | UX del POS |
| Barcode lookup | < 50ms | Escaneo rápido |
| Venta offline | < 200ms | Flujo de cobro |
| Sync push timeout | 30s | No bloquear UI |
| Sync pull timeout | 30s | No bloquear UI |

### Optimizaciones

```
1. Índices SQLite:
   - products: name, sku, is_active
   - product_barcodes: code, product_id
   - sync_queue: status, created_at

2. Lazy loading:
   - Catálogo completo al sync
   - Lazy load de imágenes (si las hay)

3. Batch sync:
   - Enviar 20 operaciones por push
   - No enviar una por una

4. Virtual scrolling:
   - Listas grandes de productos
   - Solo renderizar items visibles
```

## 30. Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|-------------|---------|-----------|
| OPFS no funciona en Safari | Alta | Medio | IndexedDB fallback |
| SQLite WASM carga lenta | Media | Bajo | Cache-First, ~1MB |
| Corrupción de SQLite | Baja | Alto | Backup sync, full resync |
| Múltiples pestañas | Media | Medio | Single-tab policy |
| Pérdida de dispositivo | Media | Alto | Sync frecuente, backup server |
| Token expirado offline | Alta | Bajo | 7-day window, notificación |
| Storage lleno | Baja | Medio | Monitoreo, limpieza |
| Conflicto de stock | Baja | Alto | Un solo POS, notificación |
| Schema incompatible | Baja | Alto | Versionado, full resync |
| Gateway de pago offline | Media | Medio | Solo efectivo offline |

## 31. Open Decisions

1. **¿Gateway de pago offline?** → Probablemente solo efectivo offline. Tarjeta requiere Internet.
2. **¿Múltiples dispositivos POS?** → Por ahora asumir uno. Diseñar para dos como máximo.
3. **¿Devolución offline?** → No recomendado. Esperar a sync.
4. **¿Print server?** → Navegador como impresora. Sin hardware adicional.
5. **¿Modo kiosco?** → Posible con PWA instalada. Evaluar.
6. **¿Multi-empresa?** → Fuera de alcance inicial. Asumir una empresa.
7. **¿CFDI offline?** → Imposible. Facturación requiere Internet.
8. **¿Fiado offline?** → No recomendado. Requiere validación server.
9. **¿Promociones offline?** → Posible si el catálogo las incluye. Evaluar.
10. **¿Backup automático del dispositivo?** → No. El servidor hace backup.
11. **¿Modo avión del POS?** → El POS ya es offline. "Modo avión" es el estado normal.
12. **¿Notificaciones push offline?** → No. Solo in-app notifications.

## 32. Recommendation

**Para una pequeña abarrotera:**

1. **Un solo dispositivo POS** — simplifica todo
2. **SQLite WASM + OPFS** como storage principal, IndexedDB como fallback
3. **Sync automático** — push de ventas, pull de catálogo
4. **Un solo turno por cajero** — reduce conflictos
5. **Efectivo offline, tarjeta online** — simple y seguro
6. **7 días máximo offline** — después requiere reconexión
7. **Sync cada 5 minutos** — balance entre frescura y batería
8. **Full resync como último recurso** — no routine
