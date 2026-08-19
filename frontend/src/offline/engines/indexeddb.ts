import type { LocalDatabase } from '../types'
import { SCHEMA_VERSION } from '../schema'

const DB_NAME = 'pro-gateway-pos'
const DB_VERSION = 1

const TABLES = [
  'categories',
  'brands',
  'units',
  'products',
  'product_barcodes',
  'sales',
  'sale_items',
  'payments',
  'inventory_movements',
  'cash_sessions',
  'cash_movements',
  'sync_queue',
  'app_state',
  'schema_version',
]

export class IndexedDBDatabase implements LocalDatabase {
  private db: IDBDatabase | null = null
  private activeTransaction: IDBTransaction | null = null

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        for (const table of TABLES) {
          if (!db.objectStoreNames.contains(table)) {
            const store = db.createObjectStore(table, { keyPath: 'id', autoIncrement: true })
            if (table === 'products') {
              store.createIndex('sku', 'sku', { unique: true })
              store.createIndex('name', 'name', { unique: false })
              store.createIndex('is_active', 'is_active', { unique: false })
            }
            if (table === 'product_barcodes') {
              store.createIndex('code', 'code', { unique: false })
              store.createIndex('product_id', 'product_id', { unique: false })
            }
            if (table === 'sales') {
              store.createIndex('sync_status', 'sync_status', { unique: false })
              store.createIndex('created_at_local', 'created_at_local', { unique: false })
            }
            if (table === 'sync_queue') {
              store.createIndex('status', 'status', { unique: false })
              store.createIndex('created_at', 'created_at', { unique: false })
            }
          }
        }
      }

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result
        this.ensureSchema().then(resolve).catch(reject)
      }

      request.onerror = () => {
        reject(new Error('Failed to open IndexedDB'))
      }
    })
  }

  private async ensureSchema(): Promise<void> {
    const version = await this.getState('schema_version')
    const currentVersion = parseInt(version || '0', 10)

    if (currentVersion === 0) {
      await this.setState('schema_version', SCHEMA_VERSION.toString())
    } else if (currentVersion > SCHEMA_VERSION) {
      throw new Error(`Incompatible local database version: ${currentVersion}. App version: ${SCHEMA_VERSION}. Update the app or clear local data.`)
    }
  }

  private promisifyRequest<T>(request: IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  private promisifyTransaction(transaction: IDBTransaction): Promise<void> {
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(transaction.error || new Error('Transaction aborted'))
      transaction.onerror = () => reject(transaction.error || new Error('Transaction failed'))
    })
  }

  async getAll<T>(table: string, filters?: Record<string, unknown>): Promise<T[]> {
    this.ensureInitialized()

    if (this.activeTransaction) {
      const store = this.activeTransaction.objectStore(table)
      const results = await this.promisifyRequest(store.getAll())
      return this.applyFilters(results, filters)
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(table, 'readonly')
      const store = transaction.objectStore(table)
      const request = store.getAll()

      request.onsuccess = () => {
        const results = request.result as T[]
        resolve(this.applyFilters(results, filters))
      }

      request.onerror = () => reject(new Error(`Failed to getAll from ${table}`))
    })
  }

  private applyFilters<T>(results: T[], filters?: Record<string, unknown>): T[] {
    if (!filters) return results
    return results.filter(item => {
      return Object.entries(filters).every(([key, value]) => {
        if (value === undefined || value === null) return true
        return (item as Record<string, unknown>)[key] === value
      })
    })
  }

  async getById<T>(table: string, id: string | number): Promise<T | null> {
    this.ensureInitialized()

    if (this.activeTransaction) {
      const store = this.activeTransaction.objectStore(table)
      const result = await this.promisifyRequest(store.get(id))
      return result || null
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(table, 'readonly')
      const store = transaction.objectStore(table)
      const request = store.get(id)

      request.onsuccess = () => resolve(request.result || null)
      request.onerror = () => reject(new Error(`Failed to getById from ${table}`))
    })
  }

  async insert<T extends Record<string, unknown>>(table: string, data: T): Promise<T> {
    this.ensureInitialized()

    if (this.activeTransaction) {
      const store = this.activeTransaction.objectStore(table)
      const result = await this.promisifyRequest(store.add(data))
      return { ...data, id: result } as T
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(table, 'readwrite')
      const store = transaction.objectStore(table)
      const request = store.add(data)

      request.onsuccess = () => resolve({ ...data, id: request.result } as T)
      request.onerror = () => reject(new Error(`Failed to insert into ${table}`))
    })
  }

  async update<T extends Record<string, unknown>>(table: string, id: string | number, data: Partial<T>): Promise<T> {
    this.ensureInitialized()

    if (this.activeTransaction) {
      const store = this.activeTransaction.objectStore(table)
      const existing = await this.promisifyRequest(store.get(id))
      const updated = { ...(existing || {}), ...data, id }
      await this.promisifyRequest(store.put(updated))
      return updated as T
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(table, 'readwrite')
      const store = transaction.objectStore(table)
      const getRequest = store.get(id)

      getRequest.onsuccess = () => {
        const existing = getRequest.result || {}
        const updated = { ...existing, ...data, id }
        const putRequest = store.put(updated)

        putRequest.onsuccess = () => resolve(updated as T)
        putRequest.onerror = () => reject(new Error(`Failed to update ${table}`))
      }

      getRequest.onerror = () => reject(new Error(`Failed to get ${table} for update`))
    })
  }

  async delete(table: string, id: string | number): Promise<void> {
    this.ensureInitialized()

    if (this.activeTransaction) {
      const store = this.activeTransaction.objectStore(table)
      await this.promisifyRequest(store.delete(id))
      return
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(table, 'readwrite')
      const store = transaction.objectStore(table)
      const request = store.delete(id)

      request.onsuccess = () => resolve()
      request.onerror = () => reject(new Error(`Failed to delete from ${table}`))
    })
  }

  async execute(_sql: string, _params?: unknown[]): Promise<unknown> {
    throw new Error('IndexedDB does not support raw SQL. Use table methods instead.')
  }

  async transaction<T>(fn: () => Promise<T>): Promise<T> {
    this.ensureInitialized()

    const tableNames = TABLES.filter(t => this.db!.objectStoreNames.contains(t))
    const transaction = this.db!.transaction(tableNames, 'readwrite')
    this.activeTransaction = transaction

    try {
      const result = await fn()
      await this.promisifyTransaction(transaction)
      return result
    } catch (error) {
      try {
        transaction.abort()
      } catch {
        // transaction may already be aborting
      }
      throw error
    } finally {
      this.activeTransaction = null
    }
  }

  async close(): Promise<void> {
    if (this.db) {
      this.db.close()
      this.db = null
      this.activeTransaction = null
    }
  }

  private async getState(key: string): Promise<string | null> {
    const result = await this.getById<{ key: string; value: string }>('app_state', key)
    return result?.value || null
  }

  private async setState(key: string, value: string): Promise<void> {
    await this.insert('app_state', { key, value })
  }

  private ensureInitialized(): void {
    if (!this.db) {
      throw new Error('Database not initialized. Call init() first.')
    }
  }
}
