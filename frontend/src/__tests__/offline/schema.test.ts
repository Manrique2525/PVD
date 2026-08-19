import { describe, it, expect } from 'vitest'
import { SCHEMA_VERSION, CREATE_TABLES_SQL } from '@/offline/schema'

describe('schema', () => {
  it('should have schema version 1', () => {
    expect(SCHEMA_VERSION).toBe(1)
  })

  it('should have create tables SQL', () => {
    expect(CREATE_TABLES_SQL).toBeDefined()
    expect(typeof CREATE_TABLES_SQL).toBe('string')
  })

  it('should include all 14 tables', () => {
    const requiredTables = [
      'categories',
      'brands',
      'units',
      'products',
      'product_barcodes',
      'sales',
      'sale_items',
      'payments',
      'inventory_movements',
      'cash_sessions',
      'cash_movements',
      'sync_queue',
      'app_state',
      'schema_version',
    ]

    for (const table of requiredTables) {
      expect(CREATE_TABLES_SQL).toContain(`CREATE TABLE IF NOT EXISTS ${table}`)
    }
  })

  it('should have correct product indexes', () => {
    expect(CREATE_TABLES_SQL).toContain('CREATE INDEX IF NOT EXISTS idx_products_name')
    expect(CREATE_TABLES_SQL).toContain('CREATE INDEX IF NOT EXISTS idx_products_sku')
    expect(CREATE_TABLES_SQL).toContain('CREATE INDEX IF NOT EXISTS idx_products_active')
  })

  it('should have barcode indexes', () => {
    expect(CREATE_TABLES_SQL).toContain('CREATE INDEX IF NOT EXISTS idx_barcodes_code')
    expect(CREATE_TABLES_SQL).toContain('CREATE INDEX IF NOT EXISTS idx_barcodes_product')
  })

  it('should have sync queue indexes', () => {
    expect(CREATE_TABLES_SQL).toContain('CREATE INDEX IF NOT EXISTS idx_sync_status')
    expect(CREATE_TABLES_SQL).toContain('CREATE INDEX IF NOT EXISTS idx_sync_created')
  })

  it('should have sales indexes', () => {
    expect(CREATE_TABLES_SQL).toContain('CREATE INDEX IF NOT EXISTS idx_sales_sync')
    expect(CREATE_TABLES_SQL).toContain('CREATE INDEX IF NOT EXISTS idx_sales_local_date')
  })

  it('should define products table with UUID primary key', () => {
    expect(CREATE_TABLES_SQL).toContain('id TEXT PRIMARY KEY')
    expect(CREATE_TABLES_SQL).toContain('sku TEXT UNIQUE NOT NULL')
  })

  it('should define foreign keys', () => {
    expect(CREATE_TABLES_SQL).toContain('FOREIGN KEY (product_id) REFERENCES products(id)')
    expect(CREATE_TABLES_SQL).toContain('FOREIGN KEY (sale_id) REFERENCES sales(id)')
    expect(CREATE_TABLES_SQL).toContain('FOREIGN KEY (cash_session_id) REFERENCES cash_sessions(id)')
  })
})
