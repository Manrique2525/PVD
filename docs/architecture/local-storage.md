# Storage Local — PRO GATEWAY POS

## 1. Visión General

El storage local almacena datos en el navegador del dispositivo para permitir operación offline.

```
┌─────────────────────────────────────────────┐
│              STORAGE LOCAL                    │
├─────────────────────────────────────────────┤
│                                              │
│  CATÁLOGO (descargado del servidor):         │
│  ┌──────────────────────────────────────┐   │
│  │  products          (SKU, precio, etc)│   │
│  │  product_barcodes  (códigos)         │   │
│  │  categories        (nombres)         │   │
│  │  brands            (nombres)         │   │
│  │  units             (nombres)         │   │
│  └──────────────────────────────────────┘   │
│                                              │
│  OPERACIONES LOCALES (generadas offline):    │
│  ┌──────────────────────────────────────┐   │
│  │  sales             (venta)           │   │
│  │  sale_items        (productos)       │   │
│  │  payments          (pagos)           │   │
│  │  inventory_moves   (movimientos)     │   │
│  │  cash_movements    (caja)            │   │
│  └──────────────────────────────────────┘   │
│                                              │
│  COLA DE SINCRONIZACIÓN:                     │
│  ┌──────────────────────────────────────┐   │
│  │  sync_queue                           │   │
│  │    id (UUID local)                    │   │
│  │    entity_type                        │   │
│  │    entity_id                          │   │
│  │    operation (create, update)         │   │
│  │    payload (JSON)                     │   │
│  │    status (PENDING, SYNCING, etc)     │   │
│  │    attempts                           │   │
│  │    created_at                         │   │
│  └──────────────────────────────────────┘   │
│                                              │
│  ESTADO:                                     │
│  ┌──────────────────────────────────────┐   │
│  │  app_state                           │   │
│  │    sync_cursor (último sync)         │   │
│  │    last_health_check                 │   │
│  │    current_status                    │   │
│  │    device_id                         │   │
│  │    catalog_synced                    │   │
│  │    schema_version                    │   │
│  └──────────────────────────────────────┘   │
│                                              │
└─────────────────────────────────────────────┘
```

## 2. Tecnología de Storage

### Estrategia: SQLite WASM + OPFS (principal), IndexedDB (fallback), Memory (testing only)

| Storage Engine | Cuándo se usa | Persistencia | Performance |
|---------------|---------------|-------------|-------------|
| SQLite WASM + OPFS | Chrome 102+, Edge 102+, Firefox 111+ | ✅ OPFS via File System Access API | Excelente |
| IndexedDB | Safari, navegadores antiguos | ✅ IndexedDB nativo | Buena |
| Memory | Testing solamente | ❌ No persiste | Solo para tests |

### Detección

```typescript
// detector.ts
async function detectStorageEngine(): Promise<'opfs' | 'indexeddb' | 'memory'> {
  if (await testOpfs()) return 'opfs'     // 1. Intentar OPFS
  if (testIndexedDB()) return 'indexeddb'  // 2. Fallback IndexedDB
  return 'memory'                          // 3. Solo testing
}
```

**Producción:** Si OPFS e IndexedDB fallan, se muestra error y se bloquea operación offline.

### Persistencia OPFS

```
sql.js ejecuta SQLite en memoria (WASM)
         ↓
Escrituras van a MEMFS (memoria del WASM)
         ↓
Después de cada transaction COMMIT:
  db.export() → Uint8Array
         ↓
File System Access API → OPFS:
  1. Escribir a db.sqlite.tmp (temporal)
  2. Escribir a db.sqlite (principal)
  3. Eliminar temporal
         ↓
Garantía: DB antigua O DB completa nueva
Nunca: DB corrupta a medias
```

### Atomicidad

```
TRANSACCIÓN:
  BEGIN TRANSACTION
    INSERT product
    INSERT barcode
    INSERT inventory_movement
  COMMIT
    ↓
  persist() → export + write OPFS
    ↓
  SUCCESS
```

Si persist() falla después del COMMIT:
  - La operación se considera NO CONFIRMADA
  - Se propaga error al caller
  - La UI debe mostrar error al usuario

### Single-Tab Lock

```
navigator.locks API (principal)
  → Lock exclusive: 'pro-gateway-pos-lock'

Fallback: localStorage-based lock
  → Timestamp + lockKey para detección de conflictos

Si otro tab tiene el lock:
  → Error: "Another POS tab is already open"
```

### Interface Común

```typescript
interface LocalDatabase {
  init(): Promise<void>
  getAll<T>(table: string, filters?: Record<string, any>): Promise<T[]>
  getById<T>(table: string, id: string | number): Promise<T | null>
  insert<T>(table: string, data: T): Promise<T>
  update<T>(table: string, id: string | number, data: Partial<T>): Promise<T>
  delete(table: string, id: string | number): Promise<void>
  execute(sql: string, params?: any[]): Promise<any>
  transaction<T>(fn: () => Promise<T>): Promise<T>  // Real atomicity
  close(): Promise<void>
}
```

## 3. Schema SQLite Local

### Tablas

```sql
-- Categorías
CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT,
  updated_at TEXT,
  sync_version INTEGER DEFAULT 0
);

-- Marcas
CREATE TABLE brands (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  is_active INTEGER DEFAULT 1,
  created_at TEXT,
  updated_at TEXT,
  sync_version INTEGER DEFAULT 0
);

-- Unidades
CREATE TABLE units (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  created_at TEXT
);

-- Productos
CREATE TABLE products (
  id TEXT PRIMARY KEY,          -- UUID
  category_id INTEGER,
  brand_id INTEGER,
  unit_id INTEGER,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  purchase_price REAL DEFAULT 0,
  sale_price REAL DEFAULT 0,
  stock INTEGER DEFAULT 0,
  min_stock INTEGER DEFAULT 5,
  image_path TEXT,
  is_active INTEGER DEFAULT 1,
  is_quick INTEGER DEFAULT 0,
  created_at TEXT,
  updated_at TEXT,
  sync_version INTEGER DEFAULT 0
);

CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_active ON products(is_active);

-- Códigos de barras
CREATE TABLE product_barcodes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id TEXT NOT NULL,
  code TEXT NOT NULL,
  type TEXT DEFAULT 'UNKNOWN',
  is_active INTEGER DEFAULT 1,
  created_at TEXT,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE INDEX idx_barcodes_code ON product_barcodes(code);
CREATE INDEX idx_barcodes_product ON product_barcodes(product_id);

-- Ventas
CREATE TABLE sales (
  id TEXT PRIMARY KEY,          -- UUID
  device_id TEXT NOT NULL,
  user_id INTEGER NOT NULL,
  cash_session_id INTEGER,
  subtotal REAL DEFAULT 0,
  discount REAL DEFAULT 0,
  tax REAL DEFAULT 0,
  total REAL DEFAULT 0,
  status TEXT DEFAULT 'completed',
  sync_status TEXT DEFAULT 'pending',
  created_at_local TEXT NOT NULL,
  created_at_server TEXT,
  synced_at TEXT
);

CREATE INDEX idx_sales_sync ON sales(sync_status);
CREATE INDEX idx_sales_local_date ON sales(created_at_local);

-- Detalle de ventas
CREATE TABLE sale_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sale_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  discount REAL DEFAULT 0,
  total REAL NOT NULL,
  FOREIGN KEY (sale_id) REFERENCES sales(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Pagos
CREATE TABLE payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sale_id TEXT NOT NULL,
  method TEXT NOT NULL,
  amount REAL NOT NULL,
  reference TEXT,
  notes TEXT,
  created_at TEXT,
  FOREIGN KEY (sale_id) REFERENCES sales(id)
);

-- Movimientos de inventario
CREATE TABLE inventory_movements (
  id TEXT PRIMARY KEY,          -- UUID
  product_id TEXT NOT NULL,
  type TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  reference_type TEXT,
  reference_id TEXT,
  user_id INTEGER NOT NULL,
  notes TEXT,
  created_at TEXT,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Sesiones de caja
CREATE TABLE cash_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id TEXT NOT NULL,
  user_id INTEGER NOT NULL,
  opening_amount REAL DEFAULT 0,
  closing_amount REAL,
  status TEXT DEFAULT 'open',
  opened_at TEXT NOT NULL,
  closed_at TEXT,
  sync_status TEXT DEFAULT 'pending'
);

-- Movimientos de caja
CREATE TABLE cash_movements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cash_session_id INTEGER NOT NULL,
  type TEXT NOT NULL,
  amount REAL NOT NULL,
  description TEXT,
  user_id INTEGER NOT NULL,
  reference_type TEXT,
  reference_id TEXT,
  created_at TEXT,
  FOREIGN KEY (cash_session_id) REFERENCES cash_sessions(id)
);

-- Cola de sincronización
CREATE TABLE sync_queue (
  id TEXT PRIMARY KEY,          -- UUID (idempotency key)
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  operation TEXT NOT NULL,
  payload TEXT NOT NULL,        -- JSON serializado
  status TEXT DEFAULT 'pending',
  attempts INTEGER DEFAULT 0,
  last_attempt_at TEXT,
  error_code TEXT,
  error_message TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX idx_sync_status ON sync_queue(status);
CREATE INDEX idx_sync_created ON sync_queue(created_at);

-- Estado de la aplicación
CREATE TABLE app_state (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Almacena:
-- sync_cursor: "1234"
-- catalog_synced: "true"
-- last_health_check: "2025-01-15T10:30:00Z"
-- device_id: "uuid-device-001"
-- schema_version: "1"
```

### Almacenes de Datos por Tabla

| Tabla | synchronization | Escritura Offline | Lectura Offline |
|-------|----------------|-------------------|-----------------|
| categories | Pull | Solo admin | SÍ |
| brands | Pull | Solo admin | SÍ |
| units | Pull | NO | SÍ |
| products | Pull | Solo admin | SÍ |
| product_barcodes | Pull | Solo admin | SÍ |
| sales | Push | SÍ | SÍ |
| sale_items | Push | SÍ | SÍ |
| payments | Push | SÍ | SÍ |
| inventory_movements | Push | SÍ | SÍ |
| cash_sessions | Push | Parcial | SÍ |
| cash_movements | Push | SÍ | SÍ |
| sync_queue | Interna | SÍ | SÍ |
| app_state | Interna | SÍ | SÍ |

## 4. Persistencia

### OPFS

```
Datos se guardan en:
  {device}/OPFS/pro-gateway-pos/sqlite/db.sqlite

Persiste:
  ✅ Reinicio del navegador
  ✅ Cerrar pestaña
  ✅ Actualizar la app

NO persiste:
  ❌ Private browsing
  ❌ Uninstall PWA
  ❌ Clear site data (en algunos navegadores)
```

### IndexedDB (Fallback)

```
Database name: "pro-gateway-pos"
Object stores: categories, brands, units, products, etc.

Persiste:
  ✅ Mismo que OPFS
  ✅ Soportado en Safari iOS
```

### Memory Only

```
Último recurso:
  - Datos en memoria
  - NO persiste tras reinicio
  - App mostrará aviso: "Datos no persistentes"
```

## 5. Tamaño y Límites

### Estimación de Tamaño

| Entidad | Cantidad Estimada | Tamaño por Registro | Total |
|---------|------------------|--------------------|----|
| categories | 20 | 200 bytes | 4 KB |
| brands | 50 | 200 bytes | 10 KB |
| units | 10 | 100 bytes | 1 KB |
| products | 1,000 | 500 bytes | 500 KB |
| product_barcodes | 1,500 | 150 bytes | 225 KB |
| sales (1 año) | 10,000 | 300 bytes | 3 MB |
| sale_items (1 año) | 30,000 | 200 bytes | 6 MB |
| payments (1 año) | 15,000 | 150 bytes | 2.25 MB |
| inventory_movements | 5,000 | 200 bytes | 1 MB |
| sync_queue | 100 | 2 KB | 200 KB |
| **TOTAL** | | | **~13 MB** |

### Límites del Storage

| Browser | Storage Disponible | Notas |
|---------|-------------------|-------|
| Chrome | ~50% del disco | Generoso |
| Firefox | ~50% del disco | Generoso |
| Safari | ~1 GB | Más limitado |
| Mobile | Variable | Depende del dispositivo |

### Gestión de Espacio

```
Cuando el storage esté > 80%:
  1. Notificar al admin
  2. Sincronizar todas las ventas pendientes
  3. Limpiar ventas ya sync'd > 30 días
  4. Nunca eliminar datos pendientes de sync

Cuando el storage esté > 95%:
  1. Bloquear operaciones nuevas
  2. Forzar sync
  3. Notificar: "ORAGE LLENO — contactar soporte"
```

## 6. Concurrencia

### Single-Tab Policy

Para una pequeña abarrotera, **una sola pestaña POS activa por dispositivo.**

```
Tab 1 (POS):
  → Tiene el lock de SQLite
  → Escribe ventas
  → Lee catálogo

Tab 2 (si existe):
  → Solo lectura (reportes)
  → NO escribe
  → Usa BroadcastChannel para actualizaciones
```

### OPFS File Locking

```
OPFS provee file locking nativo:
  - Exclusivo para escritura
  - Compartido para lectura
  - Maneja conflictos automáticamente
```

### SQLite WAL Mode

```sql
PRAGMA journal_mode = WAL;
-- Permite lecturas concurrentes con escritura
-- Mejor performance para POS
```

## 7. Migraciones Locales

### Schema Versioning

```sql
CREATE TABLE schema_version (
  version INTEGER PRIMARY KEY,
  applied_at TEXT NOT NULL
);
```

### Migraciones

```typescript
const LOCAL_MIGRATIONS = [
  {
    version: 1,
    up: `
      CREATE TABLE products (...);
      CREATE TABLE categories (...);
      CREATE TABLE brands (...);
      CREATE TABLE units (...);
      CREATE TABLE product_barcodes (...);
      CREATE TABLE sales (...);
      CREATE TABLE sale_items (...);
      CREATE TABLE payments (...);
      CREATE TABLE inventory_movements (...);
      CREATE TABLE cash_sessions (...);
      CREATE TABLE cash_movements (...);
      CREATE TABLE sync_queue (...);
      CREATE TABLE app_state (...);
      CREATE TABLE schema_version (...);
    `
  }
]
```

### Compatibilidad

- Versión local < versión servidor → full resync
- Versión local > versión servidor → error (app desactualizada)
- Versión local = versión servidor → incremental sync

## 8. Limpieza

### Ventas Sincronizadas

```sql
-- Eliminar ventas sync'd > 30 días
DELETE FROM sale_items WHERE sale_id IN (
  SELECT id FROM sales
  WHERE sync_status = 'synced'
  AND synced_at < datetime('now', '-30 days')
);

DELETE FROM payments WHERE sale_id IN (
  SELECT id FROM sales
  WHERE sync_status = 'synced'
  AND synced_at < datetime('now', '-30 days')
);

DELETE FROM sales
WHERE sync_status = 'synced'
AND synced_at < datetime('now', '-30 days');
```

### Sync Queue Completada

```sql
-- Eliminar sync_queue sync'd > 7 días
DELETE FROM sync_queue
WHERE status = 'synced'
AND created_at < datetime('now', '-7 days');
```

### Nunca Eliminar

- ❌ Datos pendientes de sync
- ❌ Catálogo (se mantiene para offline)
- ❌ app_state
- ❌ schema_version
