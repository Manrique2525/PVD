<template>
  <div class="flex h-full flex-col">
    <div class="flex items-center justify-between border-b border-gray-200 px-4 py-3">
      <h1 class="text-xl font-semibold text-gray-900">Punto de Venta</h1>
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        aria-label="Escanear producto"
        @click="showScanner = true"
      >
        <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
        </svg>
        Escanear
      </button>
    </div>

    <div class="flex-1 overflow-auto p-4">
      <div v-if="cartStore.items.length === 0" class="flex flex-col items-center justify-center py-16 text-center">
        <div class="mb-4 text-4xl" aria-hidden="true">🛒</div>
        <h2 class="mb-1 text-lg font-medium text-gray-900">Carrito vacío</h2>
        <p class="text-sm text-gray-500">Escanee un producto o seleccione uno de la lista</p>
      </div>

      <ul v-else class="divide-y divide-gray-200" role="list">
        <li
          v-for="item in cartStore.items"
          :key="item.productId"
          class="flex items-center justify-between py-3"
        >
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-gray-900">{{ item.name }}</p>
            <p class="text-sm text-gray-500">${{ item.salePrice.toFixed(2) }} c/u</p>
          </div>
          <div class="ml-4 flex items-center gap-2">
            <button
              type="button"
              class="h-7 w-7 rounded border border-gray-300 text-sm font-medium text-gray-600 hover:bg-gray-50"
              aria-label="Reducir cantidad"
              @click="cartStore.updateQuantity(item.productId, item.quantity - 1)"
            >
              -
            </button>
            <span class="w-8 text-center text-sm font-medium">{{ item.quantity }}</span>
            <button
              type="button"
              class="h-7 w-7 rounded border border-gray-300 text-sm font-medium text-gray-600 hover:bg-gray-50"
              aria-label="Aumentar cantidad"
              @click="cartStore.updateQuantity(item.productId, item.quantity + 1)"
            >
              +
            </button>
            <button
              type="button"
              class="ml-2 h-7 w-7 rounded border border-red-300 text-sm text-red-600 hover:bg-red-50"
              aria-label="Eliminar producto"
              @click="cartStore.removeItem(item.productId)"
            >
              x
            </button>
          </div>
        </li>
      </ul>
    </div>

    <div v-if="cartStore.items.length > 0" class="border-t border-gray-200 bg-gray-50 px-4 py-3">
      <div class="flex items-center justify-between">
        <span class="text-sm text-gray-600">{{ cartStore.totalItems }} producto(s)</span>
        <span class="text-lg font-semibold text-gray-900">${{ cartStore.totalAmount.toFixed(2) }}</span>
      </div>
    </div>

    <BarcodeScanner
      :is-open="showScanner"
      @close="showScanner = false"
      @product-found="handleProductFound"
      @product-not-found="handleProductNotFound"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { OfflineProduct } from '@/offline'
import { useCartStore } from '@/stores/cart'
import BarcodeScanner from '@/components/scanner/BarcodeScanner.vue'

const cartStore = useCartStore()
const showScanner = ref(false)

function handleProductFound(product: OfflineProduct, barcode: string): void {
  cartStore.addItem(product, barcode)
}

function handleProductNotFound(barcode: string): void {
  void barcode
}
</script>
