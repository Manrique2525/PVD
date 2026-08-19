import apiClient from '@/services/api'
import type { ApiResponse } from '@/types/models'

export interface Product {
  id: string
  sku: string
  name: string
  description: string | null
  purchase_price: number
  sale_price: number
  stock: number
  min_stock: number
  image_path: string | null
  is_active: boolean
  is_quick: boolean
  is_low_stock: boolean
  margin: number
  margin_percent: number
  primary_barcode: string | null
  category: Category | null
  brand: Brand | null
  unit: Unit | null
  barcodes: ProductBarcode[]
  created_at: string
  updated_at: string
}

export interface Category {
  id: number
  name: string
  description: string | null
  is_active: boolean
  products_count: number
  created_at: string
  updated_at: string
}

export interface Brand {
  id: number
  name: string
  is_active: boolean
  products_count: number
  created_at: string
  updated_at: string
}

export interface Unit {
  id: number
  name: string
  short_name: string
}

export interface ProductBarcode {
  id: number
  code: string
  type: string
  is_primary: boolean
  created_at: string
}

export interface ProductFilters {
  search?: string
  category_id?: number
  brand_id?: number
  is_active?: boolean
  low_stock?: boolean
  sort?: string
  order?: 'asc' | 'desc'
  page?: number
  per_page?: number
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  meta: {
    current_page: number
    per_page: number
    total: number
    last_page: number
  }
}

export const productService = {
  async getAll(filters: ProductFilters = {}): Promise<PaginatedResponse<Product>> {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value))
      }
    })
    const response = await apiClient.get(`/products?${params.toString()}`)
    return response.data
  },

  async getById(id: string): Promise<ApiResponse<Product>> {
    const response = await apiClient.get(`/products/${id}`)
    return response.data
  },

  async create(data: Partial<Product>): Promise<ApiResponse<Product>> {
    const response = await apiClient.post('/products', data)
    return response.data
  },

  async update(id: string, data: Partial<Product>): Promise<ApiResponse<Product>> {
    const response = await apiClient.put(`/products/${id}`, data)
    return response.data
  },

  async delete(id: string): Promise<ApiResponse<void>> {
    const response = await apiClient.delete(`/products/${id}`)
    return response.data
  },

  async lookupByBarcode(code: string): Promise<ApiResponse<Product>> {
    const response = await apiClient.get(`/products/barcode/${code}`)
    return response.data
  },

  async addBarcode(productId: string, barcode: { code: string; type?: string; is_primary?: boolean }): Promise<ApiResponse<ProductBarcode>> {
    const response = await apiClient.post(`/products/${productId}/barcodes`, barcode)
    return response.data
  },

  async removeBarcode(productId: string, barcodeId: number): Promise<ApiResponse<void>> {
    const response = await apiClient.delete(`/products/${productId}/barcodes/${barcodeId}`)
    return response.data
  },

  async getCategories(): Promise<ApiResponse<Category[]>> {
    const response = await apiClient.get('/categories')
    return response.data
  },

  async createCategory(data: Partial<Category>): Promise<ApiResponse<Category>> {
    const response = await apiClient.post('/categories', data)
    return response.data
  },

  async updateCategory(id: number, data: Partial<Category>): Promise<ApiResponse<Category>> {
    const response = await apiClient.put(`/categories/${id}`, data)
    return response.data
  },

  async deleteCategory(id: number): Promise<ApiResponse<void>> {
    const response = await apiClient.delete(`/categories/${id}`)
    return response.data
  },

  async getBrands(): Promise<ApiResponse<Brand[]>> {
    const response = await apiClient.get('/brands')
    return response.data
  },

  async createBrand(data: Partial<Brand>): Promise<ApiResponse<Brand>> {
    const response = await apiClient.post('/brands', data)
    return response.data
  },

  async updateBrand(id: number, data: Partial<Brand>): Promise<ApiResponse<Brand>> {
    const response = await apiClient.put(`/brands/${id}`, data)
    return response.data
  },

  async deleteBrand(id: number): Promise<ApiResponse<void>> {
    const response = await apiClient.delete(`/brands/${id}`)
    return response.data
  },

  async getUnits(): Promise<ApiResponse<Unit[]>> {
    const response = await apiClient.get('/units')
    return response.data
  },
}
