export const SCHEMA_VERSION = 1

export const CREATE_TABLES_SQL = `
-- Categorías
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT,
  updated_at TEXT,
  sync_version INTEGER DEFAULT 0
);

-- Marcas
CREATE TABLE IF NOT EXISTS brands (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  is_active INTEGER DEFAULT 1,
  created_at TEXT,
  updated_at TEXT,
  sync_version INTEGER DEFAULT 0
);

-- Unidades
CREATE TABLE IF NOT EXISTS units (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  created_at TEXT
);

-- Productos
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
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

CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);

-- Códigos de barras
CREATE TABLE IF NOT EXISTS product_barcodes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id TEXT NOT NULL,
  code TEXT NOT NULL,
  type TEXT DEFAULT 'UNKNOWN',
  is_active INTEGER DEFAULT 1,
  created_at TEXT,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE INDEX IF NOT EXISTS idx_barcodes_code ON product_barcodes(code);
CREATE INDEX IF NOT EXISTS idx_barcodes_product ON product_barcodes(product_id);

-- Ventas
CREATE TABLE IF NOT EXISTS sales (
  id TEXT PRIMARY KEY,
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

CREATE INDEX IF NOT EXISTS idx_sales_sync ON sales(sync_status);
CREATE INDEX IF NOT EXISTS idx_sales_local_date ON sales(created_at_local);

-- Detalle de ventas
CREATE TABLE IF NOT EXISTS sale_items (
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
CREATE TABLE IF NOT EXISTS payments (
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
CREATE TABLE IF NOT EXISTS inventory_movements (
  id TEXT PRIMARY KEY,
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
CREATE TABLE IF NOT EXISTS cash_sessions (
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
CREATE TABLE IF NOT EXISTS cash_movements (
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
CREATE TABLE IF NOT EXISTS sync_queue (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  operation TEXT NOT NULL,
  payload TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  attempts INTEGER DEFAULT 0,
  last_attempt_at TEXT,
  error_code TEXT,
  error_message TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sync_status ON sync_queue(status);
CREATE INDEX IF NOT EXISTS idx_sync_created ON sync_queue(created_at);

-- Estado de la aplicación
CREATE TABLE IF NOT EXISTS app_state (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Schema versioning
CREATE TABLE IF NOT EXISTS schema_version (
  version INTEGER PRIMARY KEY,
  applied_at TEXT NOT NULL
);
`

export const MIGRATIONS = [
  {
    version: 1,
    up: CREATE_TABLES_SQL,
  },
]
