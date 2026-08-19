import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { OfflineProduct } from '@/offline'

export interface CartItem {
  productId: string
  name: string
  salePrice: number
  quantity: number
  barcode: string
}

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])

  const totalItems = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
  const totalAmount = computed(() =>
    items.value.reduce((sum, item) => sum + item.salePrice * item.quantity, 0),
  )

  function addItem(product: OfflineProduct, barcode: string): void {
    const existing = items.value.find((item) => item.productId === product.id)

    if (existing) {
      existing.quantity++
    } else {
      items.value.push({
        productId: product.id,
        name: product.name,
        salePrice: product.sale_price,
        quantity: 1,
        barcode,
      })
    }
  }

  function removeItem(productId: string): void {
    items.value = items.value.filter((item) => item.productId !== productId)
  }

  function updateQuantity(productId: string, quantity: number): void {
    const item = items.value.find((i) => i.productId === productId)
    if (item) {
      item.quantity = Math.max(1, quantity)
    }
  }

  function clearCart(): void {
    items.value = []
  }

  return {
    items,
    totalItems,
    totalAmount,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
  }
})
