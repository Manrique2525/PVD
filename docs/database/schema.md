# Modelo de Datos — PRO GATEWAY POS

## Diagrama Entidad-Relación

```
┌─────────────────┐       ┌─────────────────┐
│    businesses    │       │      users       │
├─────────────────┤       ├─────────────────┤
│ id (PK)         │       │ id (PK)         │
│ name            │       │ business_id (FK)│
│ address         │       │ name            │
│ phone           │       │ email (unique)  │
│ rfc             │       │ password        │
│ config (JSON)   │       │ role            │
│ created_at      │       │ is_active       │
│ updated_at      │       │ created_at      │
└────────┬────────┘       │ updated_at      │
         │                └────────┬────────┘
         │                         │
         │    ┌────────────────────┘
         │    │
         ▼    ▼
┌─────────────────┐       ┌─────────────────┐
│    categories    │       │     brands       │
├─────────────────┤       ├─────────────────┤
│ id (PK)         │       │ id (PK)         │
│ business_id (FK)│       │ business_id (FK)│
│ name            │       │ name            │
│ is_active       │       │ is_active       │
│ created_at      │       │ created_at      │
│ updated_at      │       │ updated_at      │
└────────┬────────┘       └────────┬────────┘
         │                         │
         └────────────┬────────────┘
                      │
                      ▼
┌──────────────────────────────────────────────┐
│                  products                     │
├──────────────────────────────────────────────┤
│ id (PK)              UUID/ULID               │
│ business_id (FK)     → businesses            │
│ category_id (FK)     → categories            │
│ brand_id (FK)        → brands (nullable)     │
│ unit_id (FK)         → units                 │
│ sku (unique)         VARCHAR                 │
│ name                 VARCHAR                 │
│ description          TEXT (nullable)         │
│ price_purchase       DECIMAL(10,2)           │
│ price_sale           DECIMAL(10,2)           │
│ cost                 DECIMAL(10,2)           │
│ stock                INTEGER DEFAULT 0       │
│ min_stock            INTEGER DEFAULT 5       │
│ image_path           VARCHAR (nullable)      │
│ is_active            BOOLEAN DEFAULT true    │
│ is_quick             BOOLEAN DEFAULT false   │
│ created_at           TIMESTAMP               │
│ updated_at           TIMESTAMP               │
└──────────────────┬───────────────────────────┘
                   │
         ┌─────────┼─────────┐
         │         │         │
         ▼         ▼         ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│product_barcodes│ │inventory_    │ │sale_items    │
│               │ │ movements    │ │              │
├──────────────┤ ├──────────────┤ ├──────────────┤
│id (PK)       │ │id (PK)       │ │id (PK)       │
│product_id(FK)│ │product_id(FK)│ │sale_id (FK)  │
│code (unique*)│ │type          │ │product_id(FK)│
│type          │ │quantity      │ │quantity      │
│is_primary    │ │reference     │ │unit_price    │
│created_at    │ │user_id (FK)  │ │discount      │
│              │ │notes         │ │total         │
│              │ │created_at    │ │created_at    │
│              │ │              │ │              │
└──────────────┘ └──────────────┘ └──────────────┘

┌─────────────────┐       ┌─────────────────┐
│    suppliers     │       │    purchases     │
├─────────────────┤       ├─────────────────┤
│ id (PK)         │       │ id (PK)         │
│ business_id (FK)│       │ business_id (FK)│
│ name            │       │ supplier_id(FK) │
│ phone           │       │ user_id (FK)    │
│ whatsapp        │       │ status          │
│ email           │       │ subtotal        │
│ rfc (nullable)  │       │ discount        │
│ address         │       │ total           │
│ notes           │       │ notes           │
│ is_active       │       │ created_at      │
│ created_at      │       │ updated_at      │
│ updated_at      │       └────────┬────────┘
└─────────────────┘                │
                                   │
                                   ▼
                          ┌──────────────────┐
                          │ purchase_items    │
                          ├──────────────────┤
                          │ id (PK)          │
                          │ purchase_id (FK) │
                          │ product_id (FK)  │
                          │ quantity         │
                          │ unit_price       │
                          │ discount         │
                          │ total            │
                          └──────────────────┘

┌─────────────────┐       ┌─────────────────┐
│   customers      │       │  cash_sessions   │
├─────────────────┤       ├─────────────────┤
│ id (PK)         │       │ id (PK)         │
│ business_id (FK)│       │ business_id (FK)│
│ name            │       │ user_id (FK)    │
│ phone           │       │ opening_amount  │
│ email           │       │ closing_amount  │
│ rfc (nullable)  │       │ status          │
│ is_active       │       │ opened_at       │
│ created_at      │       │ closed_at       │
│ updated_at      │       │ created_at      │
└─────────────────┘       │ updated_at      │
                          └────────┬────────┘
                                   │
                    ┌──────────────┼──────────────┐
                    │              │              │
                    ▼              ▼              ▼
            ┌──────────────┐ ┌──────────┐ ┌──────────────┐
            │cash_movements│ │  sales    │ │inventory_    │
            │              │ │           │ │ movements    │
            ├──────────────┤ ├──────────┤ ├──────────────┤
            │id (PK)       │ │id (PK)   │ │id (PK)       │
            │cash_session_ │ │business_ │ │product_id    │
            │  id (FK)     │ │  id (FK) │ │type          │
            │type          │ │user_id   │ │quantity      │
            │amount        │ │  (FK)    │ │reference     │
            │description   │ │cash_sess.│ │user_id (FK)  │
            │user_id (FK)  │ │  id (FK) │ │notes         │
            │created_at    │ │customer_ │ │created_at    │
            │              │ │  id (FK) │ │              │
            │              │ │uuid      │ │              │
            │              │ │subtotal  │ │              │
            │              │ │discount  │ │              │
            │              │ │tax       │ │              │
            │              │ │total     │ │              │
            │              │ │status    │ │              │
            │              │ │created_at│ │              │
            │              │ │updated_at│ │              │
            └──────────────┘ └────┬─────┘ └──────────────┘
                                  │
                                  ▼
                          ┌──────────────┐
                          │   payments    │
                          ├──────────────┤
                          │ id (PK)      │
                          │ sale_id (FK) │
                          │ method       │
                          │ amount       │
                          │ reference    │
                          │ notes        │
                          │ created_at   │
                          └──────────────┘

┌─────────────────┐       ┌─────────────────┐
│   settings       │       │   audit_logs     │
├─────────────────┤       ├─────────────────┤
│ id (PK)         │       │ id (PK)         │
│ business_id (FK)│       │ business_id (FK)│
│ key (unique)    │       │ user_id (FK)    │
│ value           │       │ action          │
│ type            │       │ entity_type     │
│ created_at      │       │ entity_id       │
│ updated_at      │       │ old_values      │
└─────────────────┘       │ new_values      │
                          │ ip_address      │
                          │ user_agent      │
                          │ created_at      │
                          └─────────────────┘

┌──────────────────────────────┐
│       sync_operations         │
├──────────────────────────────┤
│ id (PK)                      │
│ business_id (FK)             │
│ local_id (UUID)              │
│ entity_type                  │
│ entity_id                    │
│ operation                    │
│ payload (JSONB)              │
│ status                       │
│ attempts                     │
│ last_error                   │
│ last_attempt_at              │
│ synced_at                    │
│ created_at                   │
│ updated_at                   │
└──────────────────────────────┘

┌──────────────────────────────┐
│       sync_cursors            │
├──────────────────────────────┤
│ id (PK)                      │
│ business_id (FK)             │
│ entity_type                  │
│ last_cursor                  │
│ updated_at                   │
└──────────────────────────────┘

┌─────────────────┐
│     units        │
├─────────────────┤
│ id (PK)         │
│ name            │
│ short_name      │
│ created_at      │
└─────────────────┘
```

## Tablas Detalladas

### businesses

| Campo | Tipo | Nullable | Default | Descripción |
|-------|------|----------|---------|-------------|
| id | BIGINT PK | No | auto | ID interno |
| name | VARCHAR(255) | No | - | Nombre del negocio |
| address | TEXT | Sí | null | Dirección |
| phone | VARCHAR(20) | Sí | null | Teléfono |
| rfc | VARCHAR(13) | Sí | null | RFC |
| config | JSONB | Sí | {} | Configuración flexible |
| created_at | TIMESTAMP | No | now() | |
| updated_at | TIMESTAMP | No | now() | |

### users

| Campo | Tipo | Nullable | Default | Descripción |
|-------|------|----------|---------|-------------|
| id | BIGINT PK | No | auto | ID interno |
| business_id | BIGINT FK | No | - | Negocio |
| name | VARCHAR(255) | No | - | Nombre |
| email | VARCHAR(255) | No | unique | Email |
| password | VARCHAR(255) | No | - | Hash bcrypt |
| role | ENUM | No | 'cashier' | admin, cashier |
| is_active | BOOLEAN | No | true | Activo |
| created_at | TIMESTAMP | No | now() | |
| updated_at | TIMESTAMP | No | now() | |

### products

| Campo | Tipo | Nullable | Default | Descripción |
|-------|------|----------|---------|-------------|
| id | UUID PK | No | gen_random_uuid() | ID global |
| business_id | BIGINT FK | No | - | Negocio |
| category_id | BIGINT FK | No | - | Categoría |
| brand_id | BIGINT FK | Sí | null | Marca |
| unit_id | BIGINT FK | No | 1 | Unidad (pieza) |
| sku | VARCHAR(50) | No | unique | SKU único |
| name | VARCHAR(255) | No | - | Nombre |
| description | TEXT | Sí | null | Descripción |
| price_purchase | DECIMAL(10,2) | No | 0 | Precio compra |
| price_sale | DECIMAL(10,2) | No | 0 | Precio venta |
| cost | DECIMAL(10,2) | No | 0 | Costo |
| stock | INTEGER | No | 0 | Stock actual |
| min_stock | INTEGER | No | 5 | Stock mínimo |
| image_path | VARCHAR(500) | Sí | null | Ruta imagen |
| is_active | BOOLEAN | No | true | Activo |
| is_quick | BOOLEAN | No | false | Producto rápido |
| created_at | TIMESTAMP | No | now() | |
| updated_at | TIMESTAMP | No | now() | |

### product_barcodes

| Campo | Tipo | Nullable | Default | Descripción |
|-------|------|----------|---------|-------------|
| id | BIGINT PK | No | auto | ID interno |
| product_id | UUID FK | No | - | Producto |
| code | VARCHAR(50) | No | unique | Código barras (único global) |
| type | VARCHAR(20) | No | 'EAN-13' | Tipo código |
| is_primary | BOOLEAN | No | true | Es código principal |
| created_at | TIMESTAMP | No | now() | |

> **Restricción de unicidad:** El campo `code` tiene una restricción UNIQUE global — un código de barras no puede existir en más de un producto. Además, existe un índice parcial que garantiza máximo un código principal por producto:
> ```sql
> CREATE UNIQUE INDEX idx_barcodes_primary_per_product
>   ON product_barcodes (product_id) WHERE is_primary = 1;
> ```

### sales

| Campo | Tipo | Nullable | Default | Descripción |
|-------|------|----------|---------|-------------|
| id | UUID PK | No | gen_random_uuid() | ID global |
| business_id | BIGINT FK | No | - | Negocio |
| user_id | BIGINT FK | No | - | Cajero |
| cash_session_id | BIGINT FK | Sí | null | Sesión caja |
| customer_id | BIGINT FK | Sí | null | Cliente (público general) |
| subtotal | DECIMAL(10,2) | No | 0 | Subtotal |
| discount | DECIMAL(10,2) | No | 0 | Descuento |
| tax | DECIMAL(10,2) | No | 0 | Impuesto |
| total | DECIMAL(10,2) | No | 0 | Total |
| status | ENUM | No | 'completed' | completed, cancelled, returned |
| cancellation_reason | TEXT | Sí | null | Motivo cancelación |
| cancelled_by | BIGINT FK | Sí | null | Quien canceló |
| cancelled_at | TIMESTAMP | Sí | null | Cuándo canceló |
| created_at | TIMESTAMP | No | now() | |
| updated_at | TIMESTAMP | No | now() | |

### sale_items

| Campo | Tipo | Nullable | Default | Descripción |
|-------|------|----------|---------|-------------|
| id | BIGINT PK | No | auto | ID interno |
| sale_id | UUID FK | No | - | Venta |
| product_id | UUID FK | No | - | Producto |
| quantity | INTEGER | No | 1 | Cantidad |
| unit_price | DECIMAL(10,2) | No | 0 | Precio unitario |
| discount | DECIMAL(10,2) | No | 0 | Descuento línea |
| total | DECIMAL(10,2) | No | 0 | Total línea |
| created_at | TIMESTAMP | No | now() | |

### payments

| Campo | Tipo | Nullable | Default | Descripción |
|-------|------|----------|---------|-------------|
| id | BIGINT PK | No | auto | ID interno |
| sale_id | UUID FK | No | - | Venta |
| method | ENUM | No | - | cash, card, transfer, other |
| amount | DECIMAL(10,2) | No | 0 | Monto |
| reference | VARCHAR(255) | Sí | null | Referencia |
| notes | TEXT | Sí | null | Notas |
| created_at | TIMESTAMP | No | now() | |

### cash_sessions

| Campo | Tipo | Nullable | Default | Descripción |
|-------|------|----------|---------|-------------|
| id | BIGINT PK | No | auto | ID interno |
| business_id | BIGINT FK | No | - | Negocio |
| user_id | BIGINT FK | No | - | Usuario que abre |
| opening_amount | DECIMAL(10,2) | No | 0 | Fondo inicial |
| closing_amount | DECIMAL(10,2) | Sí | null | Monto cerrado |
| status | ENUM | No | 'open' | open, closed |
| opened_at | TIMESTAMP | No | now() | Apertura |
| closed_at | TIMESTAMP | Sí | null | Cierre |
| created_at | TIMESTAMP | No | now() | |
| updated_at | TIMESTAMP | No | now() | |

### cash_movements

| Campo | Tipo | Nullable | Default | Descripción |
|-------|------|----------|---------|-------------|
| id | BIGINT PK | No | auto | ID interno |
| cash_session_id | BIGINT FK | No | - | Sesión caja |
| type | ENUM | No | - | sale, withdrawal, entry, return, adjustment |
| amount | DECIMAL(10,2) | No | 0 | Monto |
| description | TEXT | Sí | null | Descripción |
| user_id | BIGINT FK | No | - | Usuario |
| reference_type | VARCHAR(50) | Sí | null | Tipo referencia |
| reference_id | VARCHAR(100) | Sí | null | ID referencia |
| created_at | TIMESTAMP | No | now() | |

### inventory_movements

| Campo | Tipo | Nullable | Default | Descripción |
|-------|------|----------|---------|-------------|
| id | UUID PK | No | gen_random_uuid() | ID global |
| product_id | UUID FK | No | - | Producto |
| type | ENUM | No | - | purchase, sale, return, damage, adjustment, entry, exit |
| quantity | INTEGER | No | 0 | Cantidad (+ entrada, - salida) |
| reference_type | VARCHAR(50) | Sí | null | Tipo referencia |
| reference_id | VARCHAR(100) | Sí | null | ID referencia |
| user_id | BIGINT FK | No | - | Usuario |
| notes | TEXT | Sí | null | Motivo/notas |
| created_at | TIMESTAMP | No | now() | |

### sync_operations

| Campo | Tipo | Nullable | Default | Descripción |
|-------|------|----------|---------|-------------|
| id | BIGINT PK | No | auto | ID interno |
| business_id | BIGINT FK | No | - | Negocio |
| local_id | UUID | No | unique | UUID local |
| entity_type | VARCHAR(50) | No | - | Tipo entidad |
| entity_id | VARCHAR(100) | No | - | ID entidad |
| operation | ENUM | No | - | create, update, delete |
| payload | JSONB | No | - | Datos completos |
| status | ENUM | No | 'pending' | pending, syncing, synced, failed, conflict |
| attempts | INTEGER | No | 0 | Intentos |
| last_error | TEXT | Sí | null | Último error |
| last_attempt_at | TIMESTAMP | Sí | null | Último intento |
| synced_at | TIMESTAMP | Sí | null | Sincronizado |
| created_at | TIMESTAMP | No | now() | |
| updated_at | TIMESTAMP | No | now() | |

## Índices Importantes

```sql
-- Products
CREATE INDEX idx_products_business_id ON products(business_id);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_brand_id ON products(brand_id);
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_is_active ON products(is_active);
CREATE INDEX idx_products_is_quick ON products(is_quick);
CREATE INDEX idx_products_stock ON products(stock);

-- Barcodes
CREATE UNIQUE INDEX idx_barcodes_code ON product_barcodes(code);
CREATE INDEX idx_barcodes_product_id ON product_barcodes(product_id);
CREATE UNIQUE INDEX idx_barcodes_primary_per_product ON product_barcodes(product_id) WHERE is_primary = 1;

-- Sales
CREATE INDEX idx_sales_business_id ON sales(business_id);
CREATE INDEX idx_sales_user_id ON sales(user_id);
CREATE INDEX idx_sales_cash_session_id ON sales(cash_session_id);
CREATE INDEX idx_sales_created_at ON sales(created_at);
CREATE INDEX idx_sales_status ON sales(status);

-- Sale Items
CREATE INDEX idx_sale_items_sale_id ON sale_items(sale_id);
CREATE INDEX idx_sale_items_product_id ON sale_items(product_id);

-- Payments
CREATE INDEX idx_payments_sale_id ON payments(sale_id);

-- Inventory
CREATE INDEX idx_inventory_product_id ON inventory_movements(product_id);
CREATE INDEX idx_inventory_type ON inventory_movements(type);
CREATE INDEX idx_inventory_created_at ON inventory_movements(created_at);

-- Cash
CREATE INDEX idx_cash_movements_session_id ON cash_movements(cash_session_id);

-- Sync
CREATE INDEX idx_sync_local_id ON sync_operations(local_id);
CREATE INDEX idx_sync_status ON sync_operations(status);
CREATE INDEX idx_sync_entity ON sync_operations(entity_type, entity_id);

-- Audit
CREATE INDEX idx_audit_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_created_at ON audit_logs(created_at);
```

## Enums

```sql
CREATE TYPE user_role AS ENUM ('admin', 'cashier');
CREATE TYPE product_status AS ENUM ('active', 'inactive');
CREATE TYPE sale_status AS ENUM ('completed', 'cancelled', 'returned');
CREATE TYPE payment_method AS ENUM ('cash', 'card', 'transfer', 'other');
CREATE TYPE cash_session_status AS ENUM ('open', 'closed');
CREATE TYPE cash_movement_type AS ENUM ('sale', 'withdrawal', 'entry', 'return', 'adjustment');
CREATE TYPE inventory_movement_type AS ENUM ('purchase', 'sale', 'return', 'damage', 'adjustment', 'entry', 'exit');
CREATE TYPE sync_status AS ENUM ('pending', 'syncing', 'synced', 'failed', 'conflict');
CREATE TYPE sync_operation AS ENUM ('create', 'update', 'delete');
```
