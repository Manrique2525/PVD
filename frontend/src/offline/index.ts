export { createDatabase } from './database'
export { detectStorageEngine, getStorageInfo } from './detector'
export { acquireTabLock, releaseTabLock, isTabLockAvailable, withTabLock } from './tab-lock'
export { SCHEMA_VERSION, CREATE_TABLES_SQL } from './schema'
export type { LocalDatabase, StorageEngine } from './types'
export type {
  OfflineProduct,
  OfflineCategory,
  OfflineBrand,
  OfflineUnit,
  OfflineProductBarcode,
  OfflineSale,
  OfflineSaleItem,
  OfflinePayment,
  OfflineInventoryMovement,
  OfflineCashSession,
  OfflineCashMovement,
  SyncQueueItem,
  AppState,
} from './types'
