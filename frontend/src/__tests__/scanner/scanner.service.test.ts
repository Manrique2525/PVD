import { describe, it, expect, beforeEach, vi } from 'vitest'
import { MemoryDatabase } from '@/offline/engines/memory'
import { ScannerService } from '@/scanner/scanner.service'
import type { ScanEvent } from '@/scanner/types'

const testProduct = {
  id: 'prod-001',
  category_id: null,
  brand_id: null,
  unit_id: null,
  sku: 'SKU001',
  name: 'Test Product',
  description: null,
  purchase_price: 10.0,
  sale_price: 20.0,
  stock: 50,
  min_stock: 5,
  image_path: null,
  is_active: 1,
  is_quick: 0,
  created_at: '2024-01-01',
  updated_at: '2024-01-01',
  sync_version: 1,
} satisfies Record<string, unknown>

const testBarcode = {
  id: 1,
  product_id: 'prod-001',
  code: '7501020526013',
  type: 'EAN_13',
  is_active: 1,
  created_at: '2024-01-01',
} satisfies Record<string, unknown>

describe('ScannerService', () => {
  let db: MemoryDatabase
  let events: ScanEvent[]

  beforeEach(async () => {
    db = new MemoryDatabase()
    await db.init()
    await db.insert('products', testProduct)
    await db.insert('product_barcodes', testBarcode)
    events = []
  })

  function createService(cooldownMs = 800): ScannerService {
    return new ScannerService(db, { cooldownMs }, (event) => events.push(event))
  }

  describe('cooldown and dedup', () => {
    it('suppresses duplicate barcode within cooldown', async () => {
      const service = createService(2000)

      await service.processScan('7501020526013')
      expect(events).toHaveLength(1)
      expect(events[0].type).toBe('product-found')

      await service.processScan('7501020526013')
      expect(events).toHaveLength(2)
      expect(events[1]).toEqual({ type: 'duplicate-suppressed', barcode: '7501020526013' })
    })

    it('allows same barcode after cooldown expires', async () => {
      vi.useFakeTimers()
      const service = createService(100)

      await service.processScan('7501020526013')
      expect(events).toHaveLength(1)

      vi.advanceTimersByTime(150)

      await service.processScan('7501020526013')
      expect(events).toHaveLength(2)

      vi.useRealTimers()
    })

    it('allows different barcodes within cooldown', async () => {
      const service = createService(2000)

      await db.insert('product_barcodes', {
        id: 2,
        product_id: 'prod-001',
        code: 'UPC1234567',
        type: 'UPC_A',
        is_active: 1,
        created_at: '2024-01-01',
      })

      await service.processScan('7501020526013')
      await service.processScan('UPC1234567')

      expect(events).toHaveLength(2)
    })
  })

  describe('product lookup', () => {
    it('emits product-found for valid barcode', async () => {
      const service = createService()

      await service.processScan('7501020526013')

      expect(events).toHaveLength(1)
      expect(events[0]).toEqual({
        type: 'product-found',
        product: testProduct,
        barcode: '7501020526013',
      })
    })

    it('emits product-not-found for unknown barcode', async () => {
      const service = createService()

      await service.processScan('9999999999999')

      expect(events).toHaveLength(1)
      expect(events[0]).toEqual({
        type: 'product-not-found',
        barcode: '9999999999999',
      })
    })

    it('emits product-deactivated for inactive product', async () => {
      const inactiveProduct = { ...testProduct, id: 'prod-inactive', is_active: 0 }
      await db.insert('products', inactiveProduct)
      await db.insert('product_barcodes', {
        id: 10,
        product_id: 'prod-inactive',
        code: 'INACTIVE123',
        type: 'CODE_128',
        is_active: 1,
        created_at: '2024-01-01',
      })

      const service = createService()

      await service.processScan('INACTIVE123')

      expect(events).toHaveLength(1)
      expect(events[0].type).toBe('product-deactivated')
    })
  })

  describe('normalization', () => {
    it('normalizes barcode before lookup', async () => {
      const service = createService()

      await service.processScan('  7501020526013  ')

      expect(events).toHaveLength(1)
      expect(events[0].type).toBe('product-found')
    })
  })

  describe('status', () => {
    it('starts in idle status', () => {
      const service = createService()
      expect(service.getStatus()).toBe('idle')
    })
  })
})
