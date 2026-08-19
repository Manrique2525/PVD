# Relaciones — PRO GATEWAY POS

## Mapa de Relaciones

```
businesses (1) ──────── (N) users
businesses (1) ──────── (N) products
businesses (1) ──────── (N) categories
businesses (1) ──────── (N) brands
businesses (1) ──────── (N) suppliers
businesses (1) ──────── (N) customers
businesses (1) ──────── (N) cash_sessions
businesses (1) ──────── (N) sales
businesses (1) ──────── (N) purchases
businesses (1) ──────── (N) settings
businesses (1) ──────── (N) audit_logs
businesses (1) ──────── (N) sync_operations
businesses (1) ──────── (N) sync_cursors

categories (1) ──────── (N) products

brands (1) ──────────── (N) products

units (1) ───────────── (N) products

products (1) ─────────── (N) product_barcodes
products (1) ─────────── (N) sale_items
products (1) ─────────── (N) purchase_items
products (1) ─────────── (N) inventory_movements

users (1) ───────────── (N) sales (como cajero)
users (1) ───────────── (N) cash_sessions (como cajero)
users (1) ───────────── (N) cash_movements (como cajero)
users (1) ───────────── (N) inventory_movements (como cajero)
users (1) ───────────── (N) purchases (como comprador)
users (1) ───────────── (N) audit_logs (como actor)

cash_sessions (1) ────── (N) cash_movements
cash_sessions (1) ────── (N) sales

sales (1) ────────────── (N) sale_items
sales (1) ────────────── (N) payments

suppliers (1) ────────── (N) purchases

purchases (1) ────────── (N) purchase_items

customers (1) ────────── (N) sales (opcional)
```

## Relaciones en Laravel (Models)

### business → users
```php
// Business model
public function users()
{
    return $this->hasMany(User::class);
}
```

### business → products
```php
// Business model
public function products()
{
    return $this->hasMany(Product::class);
}
```

### product → barcodes
```php
// Product model
public function barcodes()
{
    return $this->hasMany(ProductBarcode::class);
}
```

> **Unicidad global del código:** La relación es uno-a-muchos, pero el campo `code` en `product_barcodes` tiene una restricción UNIQUE global — un mismo código de barras no puede pertenecer a dos productos diferentes. Esto garantiza que al escanear un código se identifique un producto único.

### product → category
```php
// Product model
public function category()
{
    return $this->belongsTo(Category::class);
}
```

### product → brand
```php
// Product model
public function brand()
{
    return $this->belongsTo(Brand::class);
}
```

### product → unit
```php
// Product model
public function unit()
{
    return $this->belongsTo(Unit::class);
}
```

### sale → items
```php
// Sale model
public function items()
{
    return $this->hasMany(SaleItem::class);
}
```

### sale → payments
```php
// Sale model
public function payments()
{
    return $this->hasMany(Payment::class);
}
```

### sale → user (cashier)
```php
// Sale model
public function user()
{
    return $this->belongsTo(User::class);
}
```

### sale → cashSession
```php
// Sale model
public function cashSession()
{
    return $this->belongsTo(CashSession::class);
}
```

### saleItem → product
```php
// SaleItem model
public function product()
{
    return $this->belongsTo(Product::class);
}
```

### cashSession → movements
```php
// CashSession model
public function movements()
{
    return $this->hasMany(CashMovement::class);
}
```

### cashSession → sales
```php
// CashSession model
public function sales()
{
    return $this->hasMany(Sale::class);
}
```

### purchase → items
```php
// Purchase model
public function items()
{
    return $this->hasMany(PurchaseItem::class);
}
```

### purchase → supplier
```php
// Purchase model
public function supplier()
{
    return $this->belongsTo(Supplier::class);
}
```

### inventoryMovement → product
```php
// InventoryMovement model
public function product()
{
    return $this->belongsTo(Product::class);
}
```

## Reglas de Integridad

### Foreign Keys

```sql
ALTER TABLE users
  ADD CONSTRAINT fk_users_business
  FOREIGN KEY (business_id) REFERENCES businesses(id)
  ON DELETE CASCADE;

ALTER TABLE products
  ADD CONSTRAINT fk_products_business
  FOREIGN KEY (business_id) REFERENCES businesses(id)
  ON DELETE CASCADE;

ALTER TABLE products
  ADD CONSTRAINT fk_products_category
  FOREIGN KEY (category_id) REFERENCES categories(id)
  ON DELETE RESTRICT;

ALTER TABLE products
  ADD CONSTRAINT fk_products_brand
  FOREIGN KEY (brand_id) REFERENCES brands(id)
  ON DELETE SET NULL;

ALTER TABLE products
  ADD CONSTRAINT fk_products_unit
  FOREIGN KEY (unit_id) REFERENCES units(id)
  ON DELETE RESTRICT;

ALTER TABLE product_barcodes
  ADD CONSTRAINT fk_barcodes_product
  FOREIGN KEY (product_id) REFERENCES products(id)
  ON DELETE CASCADE;

ALTER TABLE sales
  ADD CONSTRAINT fk_sales_business
  FOREIGN KEY (business_id) REFERENCES businesses(id)
  ON DELETE CASCADE;

ALTER TABLE sales
  ADD CONSTRAINT fk_sales_user
  FOREIGN KEY (user_id) REFERENCES users(id)
  ON DELETE RESTRICT;

ALTER TABLE sales
  ADD CONSTRAINT fk_sales_cash_session
  FOREIGN KEY (cash_session_id) REFERENCES cash_sessions(id)
  ON DELETE SET NULL;

ALTER TABLE sale_items
  ADD CONSTRAINT fk_sale_items_sale
  FOREIGN KEY (sale_id) REFERENCES sales(id)
  ON DELETE CASCADE;

ALTER TABLE sale_items
  ADD CONSTRAINT fk_sale_items_product
  FOREIGN KEY (product_id) REFERENCES products(id)
  ON DELETE RESTRICT;

ALTER TABLE payments
  ADD CONSTRAINT fk_payments_sale
  FOREIGN KEY (sale_id) REFERENCES sales(id)
  ON DELETE CASCADE;

ALTER TABLE cash_sessions
  ADD CONSTRAINT fk_cash_sessions_business
  FOREIGN KEY (business_id) REFERENCES businesses(id)
  ON DELETE CASCADE;

ALTER TABLE cash_sessions
  ADD CONSTRAINT fk_cash_sessions_user
  FOREIGN KEY (user_id) REFERENCES users(id)
  ON DELETE RESTRICT;

ALTER TABLE cash_movements
  ADD CONSTRAINT fk_cash_movements_session
  FOREIGN KEY (cash_session_id) REFERENCES cash_sessions(id)
  ON DELETE CASCADE;

ALTER TABLE cash_movements
  ADD CONSTRAINT fk_cash_movements_user
  FOREIGN KEY (user_id) REFERENCES users(id)
  ON DELETE RESTRICT;

ALTER TABLE inventory_movements
  ADD CONSTRAINT fk_inventory_product
  FOREIGN KEY (product_id) REFERENCES products(id)
  ON DELETE RESTRICT;

ALTER TABLE inventory_movements
  ADD CONSTRAINT fk_inventory_user
  FOREIGN KEY (user_id) REFERENCES users(id)
  ON DELETE RESTRICT;

ALTER TABLE purchases
  ADD CONSTRAINT fk_purchases_business
  FOREIGN KEY (business_id) REFERENCES businesses(id)
  ON DELETE CASCADE;

ALTER TABLE purchases
  ADD CONSTRAINT fk_purchases_supplier
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
  ON DELETE RESTRICT;

ALTER TABLE purchases
  ADD CONSTRAINT fk_purchases_user
  FOREIGN KEY (user_id) REFERENCES users(id)
  ON DELETE RESTRICT;

ALTER TABLE purchase_items
  ADD CONSTRAINT fk_purchase_items_purchase
  FOREIGN KEY (purchase_id) REFERENCES purchases(id)
  ON DELETE CASCADE;

ALTER TABLE purchase_items
  ADD CONSTRAINT fk_purchase_items_product
  FOREIGN KEY (product_id) REFERENCES products(id)
  ON DELETE RESTRICT;

ALTER TABLE suppliers
  ADD CONSTRAINT fk_suppliers_business
  FOREIGN KEY (business_id) REFERENCES businesses(id)
  ON DELETE CASCADE;

ALTER TABLE customers
  ADD CONSTRAINT fk_customers_business
  FOREIGN KEY (business_id) REFERENCES businesses(id)
  ON DELETE CASCADE;

ALTER TABLE categories
  ADD CONSTRAINT fk_categories_business
  FOREIGN KEY (business_id) REFERENCES businesses(id)
  ON DELETE CASCADE;

ALTER TABLE brands
  ADD CONSTRAINT fk_brands_business
  FOREIGN KEY (business_id) REFERENCES businesses(id)
  ON DELETE CASCADE;

ALTER TABLE settings
  ADD CONSTRAINT fk_settings_business
  FOREIGN KEY (business_id) REFERENCES businesses(id)
  ON DELETE CASCADE;

ALTER TABLE audit_logs
  ADD CONSTRAINT fk_audit_business
  FOREIGN KEY (business_id) REFERENCES businesses(id)
  ON DELETE CASCADE;

ALTER TABLE audit_logs
  ADD CONSTRAINT fk_audit_user
  FOREIGN KEY (user_id) REFERENCES users(id)
  ON DELETE RESTRICT;

ALTER TABLE sync_operations
  ADD CONSTRAINT fk_sync_business
  FOREIGN KEY (business_id) REFERENCES businesses(id)
  ON DELETE CASCADE;

ALTER TABLE sync_cursors
  ADD CONSTRAINT fk_sync_cursors_business
  FOREIGN KEY (business_id) REFERENCES businesses(id)
  ON DELETE CASCADE;
```

## Comportamiento de Eliminación

| Entidad | FK | Comportamiento | Razón |
|---------|-----|---------------|-------|
| business | → users | CASCADE | Si borra negocio, borra usuarios |
| business | → products | CASCADE | Si borra negocio, borra productos |
| category | → products | RESTRICT | No puede borrar categoría con productos |
| brand | → products | SET NULL | Puede borrar marca, productos quedan sin marca |
| product | → barcodes | CASCADE | Si borra producto, borra códigos |
| product | → sale_items | RESTRICT | No puede borrar producto con ventas |
| product | → purchase_items | RESTRICT | No puede borrar producto con compras |
| product | → inventory_movements | RESTRICT | No puede borrar producto con movimientos |
| sale | → sale_items | CASCADE | Si borra venta, borra items |
| sale | → payments | CASCADE | Si borra venta, borra pagos |
| sale | → cash_session | SET NULL | Si borra sesión, venta queda sin sesión |
| cash_session | → movements | CASCADE | Si borra sesión, borra movimientos |
| cash_session | → sales | SET NULL | Si borra sesión, ventas quedan sin sesión |
| purchase | → items | CASCADE | Si borra compra, borra items |
| supplier | → purchases | RESTRICT | No puede borrar proveedor con compras |

**Regla general:** Nunca borrar físicamente datos críticos. Usar soft deletes cuando sea apropiado. RESTRICT para proteger integridad.
