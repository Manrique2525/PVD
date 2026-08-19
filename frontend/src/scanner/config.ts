export const DEFAULT_SCANNER_CONFIG = {
  cooldownMs: 800,
  fps: 10,
  qrboxWidth: 250,
  qrboxHeight: 150,
  aspectRatio: 1.777778,
} as const

export const SCANNER_CONTAINER_ID = 'barcode-scanner-reader'

export const CAMERA_FACING = 'environment' as const

export const VIBRATION_DURATION_MS = 100
