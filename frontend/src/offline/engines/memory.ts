import type { LocalDatabase } from '../types'

interface StoreEntry {
  [key: string]: unknown
}

type StoreMap = Map<string | number, StoreEntry>

export class MemoryDatabase implements LocalDatabase {
  private stores: Map<string, StoreMap> = new Map()
  private initialized = false
  private snapshots: Map<string, StoreMap>[] = []

  async init(): Promise<void> {
    this.initialized = true
  }

  async getAll<T>(table: string, filters?: Record<string, unknown>): Promise<T[]> {
    this.ensureInitialized()
    const store = this.stores.get(table) || new Map()
    let results = Array.from(store.values()) as T[]

    if (filters) {
      results = results.filter(item => {
        return Object.entries(filters).every(([key, value]) => {
          if (value === undefined || value === null) return true
          return (item as Record<string, unknown>)[key] === value
        })
      })
    }

    return results
  }

  async getById<T>(table: string, id: string | number): Promise<T | null> {
    this.ensureInitialized()
    const store = this.stores.get(table)
    if (!store) return null
    return (store.get(id) as T) || null
  }

  async insert<T extends Record<string, unknown>>(table: string, data: T): Promise<T> {
    this.ensureInitialized()
    if (!this.stores.has(table)) {
      this.stores.set(table, new Map())
    }
    const store = this.stores.get(table)!
    const id = data.id || Math.random().toString(36).substring(2, 15)
    store.set(id as string | number, { ...data, id })
    return { ...data, id } as T
  }

  async update<T extends Record<string, unknown>>(table: string, id: string | number, data: Partial<T>): Promise<T> {
    this.ensureInitialized()
    const store = this.stores.get(table)
    if (!store) throw new Error(`Table ${table} not found`)
    const existing = store.get(id) || {}
    const updated = { ...existing, ...data, id }
    store.set(id, updated)
    return updated as unknown as T
  }

  async delete(table: string, id: string | number): Promise<void> {
    this.ensureInitialized()
    const store = this.stores.get(table)
    if (store) {
      store.delete(id)
    }
  }

  async execute(_sql: string, _params?: unknown[]): Promise<unknown> {
    throw new Error('MemoryDatabase does not support raw SQL. Use table methods instead.')
  }

  async transaction<T>(fn: () => Promise<T>): Promise<T> {
    this.ensureInitialized()
    const snapshot = this.takeSnapshot()
    this.snapshots.push(snapshot)
    try {
      const result = await fn()
      this.snapshots.pop()
      return result
    } catch (error) {
      this.restoreSnapshot(snapshot)
      this.snapshots.pop()
      throw error
    }
  }

  async close(): Promise<void> {
    this.stores.clear()
    this.snapshots = []
    this.initialized = false
  }

  private takeSnapshot(): Map<string, StoreMap> {
    const snapshot = new Map<string, StoreMap>()
    for (const [tableName, store] of this.stores) {
      const storeCopy = new Map<string | number, StoreEntry>()
      for (const [key, value] of store) {
        storeCopy.set(key, { ...value })
      }
      snapshot.set(tableName, storeCopy)
    }
    return snapshot
  }

  private restoreSnapshot(snapshot: Map<string, StoreMap>): void {
    this.stores = new Map()
    for (const [tableName, store] of snapshot) {
      const restoredStore = new Map<string | number, StoreEntry>()
      for (const [key, value] of store) {
        restoredStore.set(key, { ...value })
      }
      this.stores.set(tableName, restoredStore)
    }
  }

  private ensureInitialized(): void {
    if (!this.initialized) {
      throw new Error('Database not initialized. Call init() first.')
    }
  }
}
