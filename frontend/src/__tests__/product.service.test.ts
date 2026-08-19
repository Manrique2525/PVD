import { describe, it, expect, vi, beforeEach } from 'vitest'
import { productService } from '@/services/product'
import apiClient from '@/services/api'

vi.mock('@/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

describe('Product Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getAll', () => {
    it('fetches products with default params', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: [],
          meta: { current_page: 1, per_page: 20, total: 0, last_page: 0 },
        },
      }
      vi.mocked(apiClient.get).mockResolvedValue(mockResponse)

      const result = await productService.getAll()

      expect(apiClient.get).toHaveBeenCalledWith('/products?')
      expect(result.data).toEqual([])
    })

    it('passes search filters', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: [],
          meta: { current_page: 1, per_page: 20, total: 0, last_page: 0 },
        },
      }
      vi.mocked(apiClient.get).mockResolvedValue(mockResponse)

      await productService.getAll({ search: 'coca', page: 2 })

      expect(apiClient.get).toHaveBeenCalledWith('/products?search=coca&page=2')
    })
  })

  describe('getById', () => {
    it('fetches a single product', async () => {
      const mockProduct = { id: '123', name: 'Test Product' }
      vi.mocked(apiClient.get).mockResolvedValue({ data: { success: true, data: mockProduct } })

      const result = await productService.getById('123')

      expect(apiClient.get).toHaveBeenCalledWith('/products/123')
      expect(result.data.name).toBe('Test Product')
    })
  })

  describe('create', () => {
    it('creates a product', async () => {
      const mockProduct = { id: '456', name: 'New Product' }
      vi.mocked(apiClient.post).mockResolvedValue({ data: { success: true, data: mockProduct } })

      const result = await productService.create({ name: 'New Product', sale_price: 10 })

      expect(apiClient.post).toHaveBeenCalledWith('/products', { name: 'New Product', sale_price: 10 })
      expect(result.data.id).toBe('456')
    })
  })

  describe('update', () => {
    it('updates a product', async () => {
      const mockProduct = { id: '123', name: 'Updated' }
      vi.mocked(apiClient.put).mockResolvedValue({ data: { success: true, data: mockProduct } })

      const result = await productService.update('123', { name: 'Updated' })

      expect(apiClient.put).toHaveBeenCalledWith('/products/123', { name: 'Updated' })
      expect(result.data.name).toBe('Updated')
    })
  })

  describe('delete', () => {
    it('deletes a product', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue({ data: { success: true } })

      const result = await productService.delete('123')

      expect(apiClient.delete).toHaveBeenCalledWith('/products/123')
      expect(result.success).toBe(true)
    })
  })

  describe('lookupByBarcode', () => {
    it('looks up product by barcode', async () => {
      const mockProduct = { id: '789', name: 'Barcode Product' }
      vi.mocked(apiClient.get).mockResolvedValue({ data: { success: true, data: mockProduct } })

      const result = await productService.lookupByBarcode('7501020526013')

      expect(apiClient.get).toHaveBeenCalledWith('/products/barcode/7501020526013')
      expect(result.data.name).toBe('Barcode Product')
    })
  })

  describe('getCategories', () => {
    it('fetches categories', async () => {
      const mockCategories = [{ id: 1, name: 'Test' }]
      vi.mocked(apiClient.get).mockResolvedValue({ data: { success: true, data: mockCategories } })

      const result = await productService.getCategories()

      expect(apiClient.get).toHaveBeenCalledWith('/categories')
      expect(result.data).toHaveLength(1)
    })
  })

  describe('getBrands', () => {
    it('fetches brands', async () => {
      const mockBrands = [{ id: 1, name: 'Test Brand' }]
      vi.mocked(apiClient.get).mockResolvedValue({ data: { success: true, data: mockBrands } })

      const result = await productService.getBrands()

      expect(apiClient.get).toHaveBeenCalledWith('/brands')
      expect(result.data).toHaveLength(1)
    })
  })

  describe('getUnits', () => {
    it('fetches units', async () => {
      const mockUnits = [{ id: 1, name: 'Pieza', short_name: 'pza' }]
      vi.mocked(apiClient.get).mockResolvedValue({ data: { success: true, data: mockUnits } })

      const result = await productService.getUnits()

      expect(apiClient.get).toHaveBeenCalledWith('/units')
      expect(result.data).toHaveLength(1)
    })
  })
})
