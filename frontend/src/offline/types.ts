export interface LocalDatabase {
  init(): Promise<void>
  getAll<T>(table: string, filters?: Record<string, unknown>): Promise<T[]>
  getById<T>(table: string, id: string | number): Promise<T | null>
  insert<T extends Record<string, unknown>>(table: string, data: T): Promise<T>
  update<T extends Record<string, unknown>>(table: string, id: string | number, data: Partial<T>): Promise<T>
  delete(table: string, id: string | number): Promise<void>
  execute(sql: string, params?: unknown[]): Promise<unknown>
  transaction<T>(fn: () => Promise<T>): Promise<T>
  close(): Promise<void>
}

export type StorageEngine = 'opfs' | 'indexeddb' | 'memory'

export interface StorageInfo {
  engine: StorageEngine
  persisted: boolean
  usage: number | null
  quota: number | null
}

export interface OfflineProduct {
  id: string
  category_id: number | null
  brand_id: number | null
  unit_id: number | null
  sku: string
  name: string
  description: string | null
  purchase_price: number
  sale_price: number
  stock: number
  min_stock: number
  image_path: string | null
  is_active: number
  is_quick: number
  created_at: string
  updated_at: string
  sync_version: number
}

export interface OfflineCategory {
  id: number
  name: string
  description: string | null
  is_active: number
  created_at: string
  updated_at: string
  sync_version: number
}

export interface OfflineBrand {
  id: number
  name: string
  is_active: number
  created_at: string
  updated_at: string
  sync_version: number
}

export interface OfflineUnit {
  id: number
  name: string
  short_name: string
  created_at: string
}

export interface OfflineProductBarcode {
  id: number
  product_id: string
  code: string
  type: string
  is_active: number
  created_at: string
}

export interface OfflineSale {
  id: string
  device_id: string
  user_id: number
  cash_session_id: number | null
  subtotal: number
  discount: number
  tax: number
  total: number
  status: string
  sync_status: string
  created_at_local: string
  created_at_server: string | null
  synced_at: string | null
}

export interface OfflineSaleItem {
  id: number
  sale_id: string
  product_id: string
  quantity: number
  unit_price: number
  discount: number
  total: number
}

export interface OfflinePayment {
  id: number
  sale_id: string
  method: string
  amount: number
  reference: string | null
  notes: string | null
  created_at: string
}

export interface OfflineInventoryMovement {
  id: string
  product_id: string
  type: string
  quantity: number
  reference_type: string | null
  reference_id: string | null
  user_id: number
  notes: string | null
  created_at: string
}

export interface OfflineCashSession {
  id: number
  device_id: string
  user_id: number
  opening_amount: number
  closing_amount: number | null
  status: string
  opened_at: string
  closed_at: string | null
  sync_status: string
}

export interface OfflineCashMovement {
  id: number
  cash_session_id: number
  type: string
  amount: number
  description: string | null
  user_id: number
  reference_type: string | null
  reference_id: string | null
  created_at: string
}

export interface SyncQueueItem {
  id: string
  entity_type: string
  entity_id: string
  operation: string
  payload: string
  status: string
  attempts: number
  last_attempt_at: string | null
  error_code: string | null
  error_message: string | null
  created_at: string
}

export interface AppState {
  key: string
  value: string
}
