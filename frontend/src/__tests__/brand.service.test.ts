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

describe('Brand Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getBrands', () => {
    it('fetches all brands', async () => {
      const mockBrands = [
        { id: 1, name: 'Coca-Cola', is_active: true, products_count: 5 },
        { id: 2, name: 'Sabritas', is_active: true, products_count: 8 },
      ]
      vi.mocked(apiClient.get).mockResolvedValue({ data: { success: true, data: mockBrands } })

      const result = await productService.getBrands()

      expect(apiClient.get).toHaveBeenCalledWith('/brands')
      expect(result.data).toHaveLength(2)
      expect(result.data[0].name).toBe('Coca-Cola')
    })
  })

  describe('createBrand', () => {
    it('creates a brand', async () => {
      const mockBrand = { id: 3, name: 'Barcel', is_active: true, products_count: 0 }
      vi.mocked(apiClient.post).mockResolvedValue({ data: { success: true, data: mockBrand } })

      const result = await productService.createBrand({ name: 'Barcel' })

      expect(apiClient.post).toHaveBeenCalledWith('/brands', { name: 'Barcel' })
      expect(result.data.name).toBe('Barcel')
    })
  })

  describe('updateBrand', () => {
    it('updates a brand', async () => {
      const mockBrand = { id: 1, name: 'Coca-Cola FEMSA' }
      vi.mocked(apiClient.put).mockResolvedValue({ data: { success: true, data: mockBrand } })

      const result = await productService.updateBrand(1, { name: 'Coca-Cola FEMSA' })

      expect(apiClient.put).toHaveBeenCalledWith('/brands/1', { name: 'Coca-Cola FEMSA' })
      expect(result.data.name).toBe('Coca-Cola FEMSA')
    })
  })

  describe('deleteBrand', () => {
    it('deletes a brand', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue({ data: { success: true } })

      const result = await productService.deleteBrand(1)

      expect(apiClient.delete).toHaveBeenCalledWith('/brands/1')
      expect(result.success).toBe(true)
    })
  })
})
