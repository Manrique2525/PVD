export function normalizeBarcode(raw: string): string {
  return raw.trim()
}

export function isValidBarcodeLength(normalized: string): boolean {
  return normalized.length >= 4 && normalized.length <= 30
}
