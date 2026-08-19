import type { OfflineProduct } from '@/offline'

export type ScannerErrorCode =
  | 'CAMERA_PERMISSION_DENIED'
  | 'CAMERA_NOT_FOUND'
  | 'CAMERA_START_FAILED'
  | 'SCANNER_NOT_SUPPORTED'
  | 'BARCODE_NOT_FOUND'
  | 'PRODUCT_DEACTIVATED'
  | 'LOOKUP_FAILED'
  | 'HTTPS_REQUIRED'

export interface ScannerError {
  code: ScannerErrorCode
  message: string
}

export type ScannerStatus =
  | 'idle'
  | 'requesting-permission'
  | 'starting'
  | 'scanning'
  | 'paused'
  | 'error'

export interface ScanResult {
  barcode: string
  product: OfflineProduct | null
  isDuplicate: boolean
}

export interface ScannerConfig {
  cooldownMs: number
  fps: number
  qrboxWidth: number
  qrboxHeight: number
  aspectRatio: number
}

export type ScanEvent =
  | { type: 'product-found'; product: OfflineProduct; barcode: string }
  | { type: 'product-not-found'; barcode: string }
  | { type: 'product-deactivated'; product: OfflineProduct; barcode: string }
  | { type: 'error'; error: ScannerError }
  | { type: 'duplicate-suppressed'; barcode: string }
