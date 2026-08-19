import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { MemoryDatabase } from '@/offline/engines/memory'

describe('MemoryDatabase', () => {
  let db: MemoryDatabase

  beforeEach(async () => {
    db = new MemoryDatabase()
    await db.init()
  })

  afterEach(async () => {
    await db.close()
  })

  describe('init', () => {
    it('should initialize successfully', async () => {
      expect(db).toBeDefined()
    })
  })

  describe('insert', () => {
    it('should insert a record', async () => {
      const product = {
        id: 'test-1',
        sku: 'SKU001',
        name: 'Test Product',
        sale_price: 10.5,
        stock: 100,
      }

      const result = await db.insert('products', product)
      expect(result).toEqual(product)
    })

    it('should generate id if not provided', async () => {
      const product = {
        sku: 'SKU001',
        name: 'Test Product',
        sale_price: 10.5,
        stock: 100,
      }

      const result = await db.insert('products', product)
      expect(result).toHaveProperty('id')
    })

    it('should persist data within same instance', async () => {
      await db.insert('products', { id: 'p1', name: 'Product 1' })
      const result = await db.getById('products', 'p1')
      expect(result).toBeDefined()
      expect((result as Record<string, unknown>).name).toBe('Product 1')
    })
  })

  describe('getAll', () => {
    it('should return all records', async () => {
      await db.insert('products', { id: '1', name: 'Product 1' })
      await db.insert('products', { id: '2', name: 'Product 2' })

      const results = await db.getAll('products')
      expect(results).toHaveLength(2)
    })

    it('should filter records', async () => {
      await db.insert('products', { id: '1', name: 'Product 1', is_active: 1 })
      await db.insert('products', { id: '2', name: 'Product 2', is_active: 0 })

      const results = await db.getAll('products', { is_active: 1 })
      expect(results).toHaveLength(1)
      expect((results[0] as Record<string, unknown>).name).toBe('Product 1')
    })

    it('should return empty array for non-existent table', async () => {
      const results = await db.getAll('non_existent')
      expect(results).toHaveLength(0)
    })
  })

  describe('getById', () => {
    it('should return record by id', async () => {
      await db.insert('products', { id: 'test-1', name: 'Test Product' })

      const result = await db.getById('products', 'test-1')
      expect(result).toEqual({ id: 'test-1', name: 'Test Product' })
    })

    it('should return null for non-existent id', async () => {
      const result = await db.getById('products', 'non-existent')
      expect(result).toBeNull()
    })
  })

  describe('update', () => {
    it('should update a record', async () => {
      await db.insert('products', { id: '1', name: 'Original' })

      const result = await db.update('products', '1', { name: 'Updated' })
      expect(result.name).toBe('Updated')
    })

    it('should preserve unmodified fields', async () => {
      await db.insert('products', { id: '1', name: 'Original', sku: 'SKU1' })

      const result = await db.update('products', '1', { name: 'Updated' })
      expect((result as Record<string, unknown>).sku).toBe('SKU1')
      expect(result.name).toBe('Updated')
    })
  })

  describe('delete', () => {
    it('should delete a record', async () => {
      await db.insert('products', { id: '1', name: 'To Delete' })

      await db.delete('products', '1')
      const result = await db.getById('products', '1')
      expect(result).toBeNull()
    })

    it('should not throw when deleting non-existent record', async () => {
      await expect(db.delete('products', 'non-existent')).resolves.not.toThrow()
    })
  })

  describe('transaction', () => {
    it('should execute transaction', async () => {
      const result = await db.transaction(async () => {
        await db.insert('products', { id: '1', name: 'In Transaction' })
        return 'done'
      })

      expect(result).toBe('done')
      const product = await db.getById('products', '1')
      expect(product).toBeDefined()
    })

    it('should commit all writes on success', async () => {
      await db.transaction(async () => {
        await db.insert('products', { id: 'p1', name: 'Product A' })
        await db.insert('products', { id: 'p2', name: 'Product B' })
      })

      const results = await db.getAll('products')
      expect(results).toHaveLength(2)
    })

    it('should rollback all writes on error', async () => {
      await db.insert('products', { id: 'existing', name: 'Existing Product' })

      try {
        await db.transaction(async () => {
          await db.insert('products', { id: 'p1', name: 'Product A' })
          await db.insert('products', { id: 'p2', name: 'Product B' })
          throw new Error('Intentional error')
        })
      } catch {
        // expected
      }

      const results = await db.getAll('products')
      expect(results).toHaveLength(1)
      expect((results[0] as Record<string, unknown>).id).toBe('existing')
    })

    it('should not partially commit on error', async () => {
      try {
        await db.transaction(async () => {
          await db.insert('products', { id: 'p1', name: 'Product A' })
          throw new Error('Fail after first insert')
        })
      } catch {
        // expected
      }

      const results = await db.getAll('products')
      expect(results).toHaveLength(0)
    })
  })

  describe('close', () => {
    it('should close database', async () => {
      await db.close()
      await expect(db.getAll('products')).rejects.toThrow('Database not initialized')
    })

    it('should throw on operations after close', async () => {
      await db.close()
      await expect(db.insert('products', { id: '1' })).rejects.toThrow('Database not initialized')
      await expect(db.update('products', '1', { name: 'x' })).rejects.toThrow('Database not initialized')
      await expect(db.delete('products', '1')).rejects.toThrow('Database not initialized')
    })
  })

  describe('error handling', () => {
    it('should throw on operations before init', async () => {
      const freshDb = new MemoryDatabase()
      await expect(freshDb.getAll('products')).rejects.toThrow('Database not initialized')
    })
  })
})
