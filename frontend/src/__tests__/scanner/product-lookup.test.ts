import { describe, it, expect, beforeEach } from 'vitest'
import { MemoryDatabase } from '@/offline/engines/memory'
import { findProductByBarcode } from '@/scanner/product-lookup'

const sampleProduct = {
  id: 'prod-001',
  category_id: null,
  brand_id: null,
  unit_id: null,
  sku: 'SKU001',
  name: 'Coca-Cola 355ml',
  description: null,
  purchase_price: 8.0,
  sale_price: 15.0,
  stock: 100,
  min_stock: 10,
  image_path: null,
  is_active: 1,
  is_quick: 0,
  created_at: '2024-01-01',
  updated_at: '2024-01-01',
  sync_version: 1,
} satisfies Record<string, unknown>

const sampleBarcode = {
  id: 1,
  product_id: 'prod-001',
  code: '7501020526013',
  type: 'EAN_13',
  is_active: 1,
  created_at: '2024-01-01',
} satisfies Record<string, unknown>

const sampleProduct2 = {
  ...sampleProduct,
  id: 'prod-002',
  sku: 'SKU002',
  name: 'Sabritas Original',
  is_active: 0,
}

const sampleBarcode2 = {
  id: 2,
  product_id: 'prod-002',
  code: '7501005200018',
  type: 'EAN_13',
  is_active: 1,
  created_at: '2024-01-01',
}

describe('findProductByBarcode', () => {
  let db: MemoryDatabase

  beforeEach(async () => {
    db = new MemoryDatabase()
    await db.init()
    await db.insert('products', sampleProduct)
    await db.insert('product_barcodes', sampleBarcode)
    await db.insert('products', sampleProduct2)
    await db.insert('product_barcodes', sampleBarcode2)
  })

  it('finds product by valid barcode', async () => {
    const result = await findProductByBarcode(db, '7501020526013')
    expect(result.product).not.toBeNull()
    expect(result.product!.id).toBe('prod-001')
    expect(result.product!.name).toBe('Coca-Cola 355ml')
    expect(result.barcode).not.toBeNull()
    expect(result.barcode!.code).toBe('7501020526013')
  })

  it('returns null product for unknown barcode', async () => {
    const result = await findProductByBarcode(db, '9999999999999')
    expect(result.product).toBeNull()
    expect(result.barcode).toBeNull()
  })

  it('normalizes barcode before lookup', async () => {
    const result = await findProductByBarcode(db, '  7501020526013  ')
    expect(result.product).not.toBeNull()
    expect(result.product!.id).toBe('prod-001')
  })

  it('preserves leading zeros in barcode', async () => {
    await db.insert('product_barcodes', {
      id: 3,
      product_id: 'prod-001',
      code: '0012345678901',
      type: 'UPC_A',
      is_active: 1,
      created_at: '2024-01-01',
    })

    const result = await findProductByBarcode(db, '0012345678901')
    expect(result.product).not.toBeNull()
    expect(result.product!.id).toBe('prod-001')
  })

  it('rejects barcodes shorter than 4 characters', async () => {
    const result = await findProductByBarcode(db, '123')
    expect(result.product).toBeNull()
    expect(result.barcode).toBeNull()
  })

  it('finds second product correctly', async () => {
    const result = await findProductByBarcode(db, '7501005200018')
    expect(result.product).not.toBeNull()
    expect(result.product!.id).toBe('prod-002')
  })

  it('returns product even if deactivated', async () => {
    const result = await findProductByBarcode(db, '7501005200018')
    expect(result.product).not.toBeNull()
    expect(result.product!.is_active).toBe(0)
  })

  it('returns barcode without product if product missing', async () => {
    await db.insert('product_barcodes', {
      id: 4,
      product_id: 'nonexistent',
      code: 'ORPHAN123',
      type: 'CODE_128',
      is_active: 1,
      created_at: '2024-01-01',
    })

    const result = await findProductByBarcode(db, 'ORPHAN123')
    expect(result.product).toBeNull()
    expect(result.barcode).not.toBeNull()
    expect(result.barcode!.code).toBe('ORPHAN123')
  })
})
