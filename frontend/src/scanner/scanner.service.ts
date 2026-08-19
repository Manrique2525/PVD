import type { LocalDatabase } from '@/offline'
import type { ScannerConfig, ScannerStatus, ScanEvent } from './types'
import { DEFAULT_SCANNER_CONFIG } from './config'
import { normalizeBarcode } from './barcode-normalizer'
import { findProductByBarcode } from './product-lookup'
import {
  isScannerSupported,
  startScanner as decoderStart,
  stopScanner as decoderStop,
  pauseScanner as decoderPause,
  resumeScanner as decoderResume,
  destroyScanner as decoderDestroy,
  toggleTorch as decoderTorch,
  hasTorchSupport,
  getAvailableCameras,
} from './barcode-decoder'

export type ScanCallback = (event: ScanEvent) => void

export class ScannerService {
  private status: ScannerStatus = 'idle'
  private lastProcessedBarcode: string | null = null
  private lastProcessedAt: number = 0
  private torchAvailable = false
  private torchOn = false
  private config: ScannerConfig
  private db: LocalDatabase
  private onEvent: ScanCallback
  private onStatusChange: ((status: ScannerStatus) => void) | null = null
  private cameras: { id: string; label: string }[] = []

  constructor(db: LocalDatabase, config?: Partial<ScannerConfig>, onEvent?: ScanCallback) {
    this.config = { ...DEFAULT_SCANNER_CONFIG, ...config }
    this.db = db
    this.onEvent = onEvent ?? (() => {})
  }

  getStatus(): ScannerStatus {
    return this.status
  }

  isTorchAvailable(): boolean {
    return this.torchAvailable
  }

  isTorchOn(): boolean {
    return this.torchOn
  }

  getCameras(): { id: string; label: string }[] {
    return this.cameras
  }

  setOnStatusChange(callback: (status: ScannerStatus) => void): void {
    this.onStatusChange = callback
  }

  private setStatus(status: ScannerStatus): void {
    this.status = status
    this.onStatusChange?.(status)
  }

  async start(): Promise<void> {
    if (!isScannerSupported()) {
      this.setStatus('error')
      this.onEvent({
        type: 'error',
        error: { code: 'SCANNER_NOT_SUPPORTED', message: 'Escáner no soportado en este navegador' },
      })
      return
    }

    this.setStatus('requesting-permission')

    try {
      this.cameras = (await getAvailableCameras()).map((c) => ({ id: c.id, label: c.label }))
      this.torchAvailable = await hasTorchSupport()
    } catch {
      this.cameras = []
      this.torchAvailable = false
    }

    this.setStatus('starting')

    try {
      await decoderStart(
        (decodedText) => this.processScan(decodedText),
        () => {},
        this.config,
      )
      this.setStatus('scanning')
    } catch (err) {
      this.setStatus('error')
      const message = err instanceof Error ? err.message : 'Error al iniciar cámara'
      this.onEvent({
        type: 'error',
        error: { code: 'CAMERA_START_FAILED', message },
      })
    }
  }

  async stop(): Promise<void> {
    await decoderStop()
    decoderDestroy()
    this.torchOn = false
    this.setStatus('idle')
  }

  async pause(): Promise<void> {
    if (this.status === 'scanning') {
      await decoderPause()
      this.setStatus('paused')
    }
  }

  async resume(): Promise<void> {
    if (this.status === 'paused') {
      await decoderResume()
      this.setStatus('scanning')
    }
  }

  async toggleTorch(): Promise<boolean> {
    const result = await decoderTorch()
    this.torchOn = result
    return result
  }

  async processScan(decodedText: string): Promise<void> {
    const barcode = normalizeBarcode(decodedText)

    if (!barcode) return

    const now = Date.now()
    const isDuplicate =
      this.lastProcessedBarcode === barcode && now - this.lastProcessedAt < this.config.cooldownMs

    if (isDuplicate) {
      this.onEvent({ type: 'duplicate-suppressed', barcode })
      return
    }

    this.lastProcessedBarcode = barcode
    this.lastProcessedAt = now

    await this.lookupProduct(barcode)
  }

  private async lookupProduct(barcode: string): Promise<void> {
    try {
      const { product } = await findProductByBarcode(this.db, barcode)

      if (!product) {
        this.onEvent({ type: 'product-not-found', barcode })
        return
      }

      if (product.is_active === 0) {
        this.onEvent({ type: 'product-deactivated', product, barcode })
        return
      }

      this.onEvent({ type: 'product-found', product, barcode })
    } catch {
      this.onEvent({
        type: 'error',
        error: { code: 'LOOKUP_FAILED', message: 'Error al buscar producto' },
      })
    }
  }

  destroy(): void {
    decoderDestroy()
    this.torchOn = false
    this.lastProcessedBarcode = null
    this.lastProcessedAt = 0
    this.setStatus('idle')
  }
}
