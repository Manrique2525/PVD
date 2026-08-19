import { ref, computed, onUnmounted, type Ref } from 'vue'
import type { LocalDatabase, OfflineProduct } from '@/offline'
import type { ScannerStatus, ScannerConfig, ScanEvent, ScannerError } from './types'
import { ScannerService } from './scanner.service'
import { VIBRATION_DURATION_MS } from './config'

export interface UseScannerReturn {
  status: Ref<ScannerStatus>
  lastScannedProduct: Ref<OfflineProduct | null>
  lastScannedBarcode: Ref<string | null>
  error: Ref<ScannerError | null>
  isScanning: Ref<boolean>
  isTorchAvailable: Ref<boolean>
  isTorchOn: Ref<boolean>

  start: () => Promise<void>
  stop: () => Promise<void>
  pause: () => Promise<void>
  resume: () => Promise<void>
  toggleTorch: () => Promise<boolean>
  clearError: () => void
  clearLastScanned: () => void

  onProductFound: (callback: (product: OfflineProduct, barcode: string) => void) => void
  onProductNotFound: (callback: (barcode: string) => void) => void
  onProductDeactivated: (callback: (product: OfflineProduct, barcode: string) => void) => void
}

export function useScanner(
  db: LocalDatabase,
  config?: Partial<ScannerConfig>,
): UseScannerReturn {
  const status = ref<ScannerStatus>('idle')
  const lastScannedProduct = ref<OfflineProduct | null>(null)
  const lastScannedBarcode = ref<string | null>(null)
  const error = ref<ScannerError | null>(null)
  const isTorchAvailable = ref(false)
  const isTorchOn = ref(false)

  const isScanning = computed(() => status.value === 'scanning')

  let productFoundCallback: ((product: OfflineProduct, barcode: string) => void) | null = null
  let productNotFoundCallback: ((barcode: string) => void) | null = null
  let productDeactivatedCallback: ((product: OfflineProduct, barcode: string) => void) | null = null

  const service = new ScannerService(db, config, handleEvent)

  service.setOnStatusChange((newStatus) => {
    status.value = newStatus
  })

  function handleEvent(event: ScanEvent): void {
    switch (event.type) {
      case 'product-found':
        lastScannedProduct.value = event.product
        lastScannedBarcode.value = event.barcode
        error.value = null
        triggerHaptic()
        productFoundCallback?.(event.product, event.barcode)
        break

      case 'product-not-found':
        lastScannedBarcode.value = event.barcode
        lastScannedProduct.value = null
        error.value = {
          code: 'BARCODE_NOT_FOUND',
          message: `Producto no encontrado: ${event.barcode}`,
        }
        productNotFoundCallback?.(event.barcode)
        break

      case 'product-deactivated':
        lastScannedProduct.value = event.product
        lastScannedBarcode.value = event.barcode
        error.value = {
          code: 'PRODUCT_DEACTIVATED',
          message: 'Producto no disponible',
        }
        productDeactivatedCallback?.(event.product, event.barcode)
        break

      case 'duplicate-suppressed':
        break

      case 'error':
        error.value = event.error
        break
    }
  }

  function triggerHaptic(): void {
    if (navigator.vibrate) {
      navigator.vibrate(VIBRATION_DURATION_MS)
    }
  }

  async function start(): Promise<void> {
    error.value = null
    await service.start()
    isTorchAvailable.value = service.isTorchAvailable()
  }

  async function stop(): Promise<void> {
    await service.stop()
    isTorchOn.value = false
  }

  async function pause(): Promise<void> {
    await service.pause()
  }

  async function resume(): Promise<void> {
    await service.resume()
  }

  async function toggleTorch(): Promise<boolean> {
    const result = await service.toggleTorch()
    isTorchOn.value = result
    return result
  }

  function clearError(): void {
    error.value = null
  }

  function clearLastScanned(): void {
    lastScannedProduct.value = null
    lastScannedBarcode.value = null
  }

  function onProductFound(callback: (product: OfflineProduct, barcode: string) => void): void {
    productFoundCallback = callback
  }

  function onProductNotFound(callback: (barcode: string) => void): void {
    productNotFoundCallback = callback
  }

  function onProductDeactivated(callback: (product: OfflineProduct, barcode: string) => void): void {
    productDeactivatedCallback = callback
  }

  onUnmounted(() => {
    service.destroy()
  })

  return {
    status,
    lastScannedProduct,
    lastScannedBarcode,
    error,
    isScanning,
    isTorchAvailable,
    isTorchOn,
    start,
    stop,
    pause,
    resume,
    toggleTorch,
    clearError,
    clearLastScanned,
    onProductFound,
    onProductNotFound,
    onProductDeactivated,
  }
}
