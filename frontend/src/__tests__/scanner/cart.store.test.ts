import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useCartStore } from '@/stores/cart'
import type { OfflineProduct } from '@/offline/types'

const mockProduct: OfflineProduct = {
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
}

const mockProduct2: OfflineProduct = {
  ...mockProduct,
  id: 'prod-002',
  name: 'Pepsi 500ml',
  sale_price: 18.0,
}

describe('CartStore', () => {
  let cart: ReturnType<typeof useCartStore>

  beforeEach(() => {
    setActivePinia(createPinia())
    cart = useCartStore()
  })

  it('starts empty', () => {
    expect(cart.items).toHaveLength(0)
    expect(cart.totalItems).toBe(0)
    expect(cart.totalAmount).toBe(0)
  })

  it('adds a new product', () => {
    cart.addItem(mockProduct, '7501020526013')

    expect(cart.items).toHaveLength(1)
    expect(cart.items[0].quantity).toBe(1)
    expect(cart.items[0].name).toBe('Coca-Cola 355ml')
  })

  it('increments quantity for duplicate product', () => {
    cart.addItem(mockProduct, '7501020526013')
    cart.addItem(mockProduct, '7501020526013')
    cart.addItem(mockProduct, '7501020526013')

    expect(cart.items).toHaveLength(1)
    expect(cart.items[0].quantity).toBe(3)
  })

  it('calculates totalItems correctly', () => {
    cart.addItem(mockProduct, '7501020526013')
    cart.addItem(mockProduct, '7501020526013')
    cart.addItem(mockProduct2, '7501005200018')

    expect(cart.totalItems).toBe(3)
  })

  it('calculates totalAmount correctly', () => {
    cart.addItem(mockProduct, '7501020526013')
    cart.addItem(mockProduct, '7501020526013')
    cart.addItem(mockProduct2, '7501005200018')

    expect(cart.totalAmount).toBe(48)
  })

  it('removes a product', () => {
    cart.addItem(mockProduct, '7501020526013')
    cart.removeItem('prod-001')

    expect(cart.items).toHaveLength(0)
  })

  it('updates quantity', () => {
    cart.addItem(mockProduct, '7501020526013')
    cart.updateQuantity('prod-001', 5)

    expect(cart.items[0].quantity).toBe(5)
  })

  it('prevents quantity below 1', () => {
    cart.addItem(mockProduct, '7501020526013')
    cart.updateQuantity('prod-001', 0)

    expect(cart.items[0].quantity).toBe(1)
  })

  it('clears the cart', () => {
    cart.addItem(mockProduct, '7501020526013')
    cart.addItem(mockProduct2, '7501005200018')
    cart.clearCart()

    expect(cart.items).toHaveLength(0)
    expect(cart.totalItems).toBe(0)
    expect(cart.totalAmount).toBe(0)
  })

  it('handles multiple different products', () => {
    cart.addItem(mockProduct, '7501020526013')
    cart.addItem(mockProduct2, '7501005200018')

    expect(cart.items).toHaveLength(2)
  })
})
