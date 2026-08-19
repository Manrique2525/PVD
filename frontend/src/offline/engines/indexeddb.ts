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
    if (parseInt(version || '0') < SCHEMA_VERSION) {
      await this.setState('schema_version', SCHEMA_VERSION.toString())
    }
  }

  async getAll<T>(table: string, filters?: Record<string, unknown>): Promise<T[]> {
    this.ensureInitialized()
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(table, 'readonly')
      const store = transaction.objectStore(table)
      const request = store.getAll()

      request.onsuccess = () => {
        let results = request.result as T[]
        if (filters) {
          results = results.filter(item => {
            return Object.entries(filters).every(([key, value]) => {
              if (value === undefined || value === null) return true
              return (item as Record<string, unknown>)[key] === value
            })
          })
        }
        resolve(results)
      }

      request.onerror = () => reject(new Error(`Failed to getAll from ${table}`))
    })
  }

  async getById<T>(table: string, id: string | number): Promise<T | null> {
    this.ensureInitialized()
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(table, 'readonly')
      const store = transaction.objectStore(table)
      const request = store.get(id)

      request.onsuccess = () => {
        resolve(request.result || null)
      }

      request.onerror = () => reject(new Error(`Failed to getById from ${table}`))
    })
  }

  async insert<T extends Record<string, unknown>>(table: string, data: T): Promise<T> {
    this.ensureInitialized()
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(table, 'readwrite')
      const store = transaction.objectStore(table)
      const request = store.add(data)

      request.onsuccess = () => {
        resolve({ ...data, id: request.result } as T)
      }

      request.onerror = () => reject(new Error(`Failed to insert into ${table}`))
    })
  }

  async update<T extends Record<string, unknown>>(table: string, id: string | number, data: Partial<T>): Promise<T> {
    this.ensureInitialized()
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(table, 'readwrite')
      const store = transaction.objectStore(table)
      const getRequest = store.get(id)

      getRequest.onsuccess = () => {
        const existing = getRequest.result || {}
        const updated = { ...existing, ...data, id }
        const putRequest = store.put(updated)

        putRequest.onsuccess = () => {
          resolve(updated as T)
        }

        putRequest.onerror = () => reject(new Error(`Failed to update ${table}`))
      }

      getRequest.onerror = () => reject(new Error(`Failed to get ${table} for update`))
    })
  }

  async delete(table: string, id: string | number): Promise<void> {
    this.ensureInitialized()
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
    return fn()
  }

  async close(): Promise<void> {
    if (this.db) {
      this.db.close()
      this.db = null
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
