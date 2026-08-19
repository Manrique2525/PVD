import {
  Html5Qrcode,
  Html5QrcodeSupportedFormats,
  type CameraDevice,
} from 'html5-qrcode'
import type { ScannerConfig } from './types'
import { SCANNER_CONTAINER_ID } from './config'

let html5QrcodeInstance: Html5Qrcode | null = null

export function isScannerSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    navigator.mediaDevices !== undefined &&
    typeof navigator.mediaDevices.getUserMedia === 'function'
  )
}

export async function getAvailableCameras(): Promise<CameraDevice[]> {
  if (!isScannerSupported()) return []
  try {
    return await Html5Qrcode.getCameras()
  } catch {
    return []
  }
}

export function createScanner(
  onScanSuccess: (decodedText: string) => void,
  onScanFailure: () => void,
  config: ScannerConfig,
): Html5Qrcode {
  if (html5QrcodeInstance) {
    destroyScanner()
  }

  const container = document.getElementById(SCANNER_CONTAINER_ID)
  if (!container) {
    throw new Error(`Scanner container #${SCANNER_CONTAINER_ID} not found`)
  }

  html5QrcodeInstance = new Html5Qrcode(SCANNER_CONTAINER_ID, {
    verbose: false,
    formatsToSupport: [
      Html5QrcodeSupportedFormats.EAN_13,
      Html5QrcodeSupportedFormats.UPC_A,
      Html5QrcodeSupportedFormats.EAN_8,
      Html5QrcodeSupportedFormats.UPC_E,
      Html5QrcodeSupportedFormats.CODE_128,
      Html5QrcodeSupportedFormats.CODE_39,
    ],
  })

  void html5QrcodeInstance.start(
    { facingMode: 'environment' },
    {
      fps: config.fps,
      qrbox: { width: config.qrboxWidth, height: config.qrboxHeight },
      aspectRatio: config.aspectRatio,
    },
    (decodedText) => {
      onScanSuccess(decodedText)
    },
    () => {
      onScanFailure()
    },
  )

  return html5QrcodeInstance
}

export async function startScanner(
  onScanSuccess: (decodedText: string) => void,
  onScanFailure: () => void,
  config: ScannerConfig,
): Promise<void> {
  await createScanner(onScanSuccess, onScanFailure, config)
}

export async function pauseScanner(): Promise<void> {
  if (html5QrcodeInstance) {
    try {
      html5QrcodeInstance.pause(true)
    } catch {
      // Ignore pause errors
    }
  }
}

export async function resumeScanner(): Promise<void> {
  if (html5QrcodeInstance) {
    try {
      html5QrcodeInstance.resume()
    } catch {
      // Ignore resume errors
    }
  }
}

export async function stopScanner(): Promise<void> {
  if (html5QrcodeInstance) {
    try {
      const state = html5QrcodeInstance.getState()
      if (state === 2) {
        await html5QrcodeInstance.stop()
      }
    } catch {
      // Ignore stop errors — proceed to destroy
    }
  }
}

export function destroyScanner(): void {
  if (html5QrcodeInstance) {
    try {
      const state = html5QrcodeInstance.getState()
      if (state === 2) {
        void html5QrcodeInstance.stop().catch(() => {})
      }
    } catch {
      // Ignore
    }
    html5QrcodeInstance.clear()
    html5QrcodeInstance = null
  }
}

export async function toggleTorch(): Promise<boolean> {
  if (!html5QrcodeInstance) return false
  try {
    const state = html5QrcodeInstance.getState()
    if (state !== 2) return false

    const videoElement = document.querySelector(`#${SCANNER_CONTAINER_ID} video`)
    if (!videoElement) return false

    const mediaStream = (videoElement as HTMLVideoElement).srcObject as MediaStream | null
    if (!mediaStream) return false

    const videoTrack = mediaStream.getVideoTracks()[0]
    if (!videoTrack) return false

    const capabilities = videoTrack.getCapabilities() as { torch?: boolean }
    if (!capabilities.torch) return false

    const settings = videoTrack.getSettings() as { torch?: boolean }
    const newTorchState = !(settings.torch ?? false)

    await videoTrack.applyConstraints({
      advanced: [{ torch: newTorchState } as MediaTrackConstraintSet],
    })

    return newTorchState
  } catch {
    return false
  }
}

export async function hasTorchSupport(): Promise<boolean> {
  try {
    const cameras = await getAvailableCameras()
    if (cameras.length === 0) return false

    const backCamera = cameras.find(
      (c) => c.label.toLowerCase().includes('back') || c.label.toLowerCase().includes('trasera'),
    )
    const cameraId = backCamera?.id ?? cameras[0]?.id
    if (!cameraId) return false

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { deviceId: cameraId },
    })

    const track = stream.getVideoTracks()[0]
    const capabilities = track.getCapabilities() as { torch?: boolean }
    const hasTorch = capabilities.torch === true

    stream.getTracks().forEach((t) => t.stop())

    return hasTorch
  } catch {
    return false
  }
}
