import { describe, it, expect } from 'vitest'
import { SCHEMA_VERSION, CREATE_TABLES_SQL } from '@/offline/schema'

describe('schema', () => {
  it('should have schema version', () => {
    expect(SCHEMA_VERSION).toBe(1)
  })

  it('should have create tables SQL', () => {
    expect(CREATE_TABLES_SQL).toBeDefined()
    expect(typeof CREATE_TABLES_SQL).toBe('string')
  })

  it('should include all required tables', () => {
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
})
