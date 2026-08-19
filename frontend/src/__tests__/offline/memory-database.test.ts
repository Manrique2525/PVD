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
  })

  describe('delete', () => {
    it('should delete a record', async () => {
      await db.insert('products', { id: '1', name: 'To Delete' })

      await db.delete('products', '1')
      const result = await db.getById('products', '1')
      expect(result).toBeNull()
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
  })

  describe('close', () => {
    it('should close database', async () => {
      await db.close()
      await expect(db.getAll('products')).rejects.toThrow('Database not initialized')
    })
  })
})
