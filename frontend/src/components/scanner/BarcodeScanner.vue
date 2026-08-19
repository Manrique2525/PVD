<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex flex-col bg-black"
      role="dialog"
      aria-modal="true"
      aria-label="Escáner de códigos de barras"
      @keydown.escape="handleClose"
    >
      <header class="flex items-center justify-between bg-gray-900 px-4 py-3">
        <h1 class="text-sm font-medium text-white">Escanear producto</h1>
        <button
          type="button"
          class="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-white"
          aria-label="Cerrar escáner"
          @click="handleClose"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </header>

      <div class="relative flex-1 bg-black">
        <div :id="SCANNER_CONTAINER_ID" class="h-full w-full" />

        <ScannerOverlay
          v-if="status === 'scanning'"
          :scanning="true"
        />

        <ScannerPermission
          v-if="error && !isScanning"
          :error-code="error.code"
          @retry="startScanner"
          @search-manual="handleClose"
        />

        <div
          v-if="status === 'starting' || status === 'requesting-permission'"
          class="absolute inset-0 flex items-center justify-center bg-black/80"
        >
          <div class="text-center">
            <div class="mb-3 inline-block h-8 w-8 animate-spin rounded-full border-2 border-white border-t-transparent" />
            <p class="text-sm text-white">
              {{ status === 'requesting-permission' ? 'Solicitando permiso de cámara...' : 'Iniciando cámara...' }}
            </p>
          </div>
        </div>
      </div>

      <footer class="bg-gray-900 px-4 py-3">
        <div
          v-if="lastScannedBarcode && lastScannedProduct"
          class="mb-2 flex items-center gap-2 rounded-lg bg-green-900/50 px-3 py-2"
        >
          <span class="text-green-400" aria-hidden="true">✓</span>
          <span class="text-sm text-green-300">{{ lastScannedProduct.name }}</span>
          <span class="ml-auto text-xs text-green-400">${{ lastScannedProduct.sale_price.toFixed(2) }}</span>
        </div>

        <div
          v-else-if="lastScannedBarcode && !lastScannedProduct && error?.code === 'BARCODE_NOT_FOUND'"
          class="mb-2 rounded-lg bg-yellow-900/50 px-3 py-2"
        >
          <p class="text-sm text-yellow-300">Producto no encontrado</p>
          <p class="font-mono text-xs text-yellow-400">{{ lastScannedBarcode }}</p>
        </div>

        <div
          v-else-if="error?.code === 'PRODUCT_DEACTIVATED'"
          class="mb-2 rounded-lg bg-red-900/50 px-3 py-2"
        >
          <p class="text-sm text-red-300">Producto no disponible</p>
        </div>

        <div class="flex items-center gap-3">
          <button
            v-if="isTorchAvailable && isScanning"
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded-full text-lg"
            :class="isTorchOn ? 'bg-yellow-500 text-black' : 'bg-gray-700 text-white'"
            :aria-label="isTorchOn ? 'Apagar linterna' : 'Encender linterna'"
            @click="handleToggleTorch"
          >
            🔦
          </button>
          <p class="flex-1 text-center text-xs text-gray-400">
            {{ statusText }}
          </p>
        </div>
      </footer>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, watch, onMounted, onUnmounted } from 'vue'
import { createDatabase } from '@/offline'
import { useScanner, SCANNER_CONTAINER_ID } from '@/scanner'
import type { OfflineProduct } from '@/offline'
import ScannerOverlay from './ScannerOverlay.vue'
import ScannerPermission from './ScannerPermission.vue'

const props = defineProps<{ isOpen: boolean }>()

const emit = defineEmits<{
  close: []
  'product-found': [product: OfflineProduct, barcode: string]
  'product-not-found': [barcode: string]
}>()

const db = await createDatabase()
await db.init()

const {
  status,
  lastScannedProduct,
  lastScannedBarcode,
  error,
  isScanning,
  isTorchAvailable,
  isTorchOn,
  start,
  stop,
  toggleTorch,
  clearError,
  onProductFound,
  onProductNotFound,
} = useScanner(db)

onProductFound((product, barcode) => {
  emit('product-found', product, barcode)
})

onProductNotFound((barcode) => {
  emit('product-not-found', barcode)
})

const statusText = computed(() => {
  switch (status.value) {
    case 'scanning':
      return 'Apunte a un código de barras'
    case 'paused':
      return 'Escáner en pausa'
    case 'starting':
      return 'Iniciando...'
    case 'requesting-permission':
      return 'Solicitando permiso...'
    case 'error':
      return error.value?.message ?? 'Error'
    default:
      return 'Listo'
  }
})

async function startScanner(): Promise<void> {
  clearError()
  await start()
}

async function handleToggleTorch(): Promise<void> {
  await toggleTorch()
}

function handleClose(): void {
  emit('close')
}

watch(
  () => props.isOpen,
  async (open) => {
    if (open) {
      await startScanner()
    } else {
      await stop()
    }
  },
)

onMounted(() => {
  if (props.isOpen) {
    void startScanner()
  }
})

onUnmounted(() => {
  void stop()
})
</script>
