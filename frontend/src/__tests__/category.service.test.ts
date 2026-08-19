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

describe('Category Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getCategories', () => {
    it('fetches all categories', async () => {
      const mockCategories = [
        { id: 1, name: 'Bebidas', description: null, is_active: true, products_count: 5 },
        { id: 2, name: 'Snacks', description: 'Sabritas', is_active: true, products_count: 10 },
      ]
      vi.mocked(apiClient.get).mockResolvedValue({ data: { success: true, data: mockCategories } })

      const result = await productService.getCategories()

      expect(apiClient.get).toHaveBeenCalledWith('/categories')
      expect(result.data).toHaveLength(2)
      expect(result.data[0].name).toBe('Bebidas')
    })
  })

  describe('createCategory', () => {
    it('creates a category', async () => {
      const mockCategory = { id: 3, name: 'Lácteos', description: null, is_active: true, products_count: 0 }
      vi.mocked(apiClient.post).mockResolvedValue({ data: { success: true, data: mockCategory } })

      const result = await productService.createCategory({ name: 'Lácteos' })

      expect(apiClient.post).toHaveBeenCalledWith('/categories', { name: 'Lácteos' })
      expect(result.data.name).toBe('Lácteos')
    })
  })

  describe('updateCategory', () => {
    it('updates a category', async () => {
      const mockCategory = { id: 1, name: 'Bebidas Updated' }
      vi.mocked(apiClient.put).mockResolvedValue({ data: { success: true, data: mockCategory } })

      const result = await productService.updateCategory(1, { name: 'Bebidas Updated' })

      expect(apiClient.put).toHaveBeenCalledWith('/categories/1', { name: 'Bebidas Updated' })
      expect(result.data.name).toBe('Bebidas Updated')
    })
  })

  describe('deleteCategory', () => {
    it('deletes a category', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue({ data: { success: true } })

      const result = await productService.deleteCategory(1)

      expect(apiClient.delete).toHaveBeenCalledWith('/categories/1')
      expect(result.success).toBe(true)
    })
  })
})
