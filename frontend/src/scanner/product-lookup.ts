import type { LocalDatabase, OfflineProduct, OfflineProductBarcode } from '@/offline'
import { normalizeBarcode, isValidBarcodeLength } from './barcode-normalizer'

export interface ProductLookupResult {
  product: OfflineProduct | null
  barcode: OfflineProductBarcode | null
}

export async function findProductByBarcode(
  db: LocalDatabase,
  rawBarcode: string,
): Promise<ProductLookupResult> {
  const code = normalizeBarcode(rawBarcode)

  if (!isValidBarcodeLength(code)) {
    return { product: null, barcode: null }
  }

  const barcodes = await db.getAll<OfflineProductBarcode>('product_barcodes', { code })

  if (barcodes.length === 0) {
    return { product: null, barcode: null }
  }

  const matchedBarcode = barcodes[0]
  const product = await db.getById<OfflineProduct>('products', matchedBarcode.product_id)

  if (!product) {
    return { product: null, barcode: matchedBarcode }
  }

  return { product, barcode: matchedBarcode }
}
