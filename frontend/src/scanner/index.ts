export { useScanner } from './useScanner'
export type { UseScannerReturn } from './useScanner'
export { normalizeBarcode, isValidBarcodeLength } from './barcode-normalizer'
export { findProductByBarcode } from './product-lookup'
export type { ProductLookupResult } from './product-lookup'
export { DEFAULT_SCANNER_CONFIG, SCANNER_CONTAINER_ID } from './config'
export {
  isScannerSupported,
  getAvailableCameras,
} from './barcode-decoder'
export type {
  ScannerErrorCode,
  ScannerError,
  ScannerStatus,
  ScanResult,
  ScannerConfig,
  ScanEvent,
} from './types'
