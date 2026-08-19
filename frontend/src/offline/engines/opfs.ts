import type { LocalDatabase } from '../types'
import { SCHEMA_VERSION, CREATE_TABLES_SQL } from '../schema'

interface SqlDb {
  run(sql: string, params?: unknown[]): void
  exec(sql: string, params?: unknown[]): Array<{ columns: string[]; values: unknown[][] }>
  export(): Uint8Array
  close(): void
}

export class OpfsDatabase implements LocalDatabase {
  private db: SqlDb | null = null

  async init(): Promise<void> {
    const sqlPromise = import('sql.js')
    const SQL = await sqlPromise
    const sql = await SQL.default({
      locateFile: (file: string) => `https://sql.js.org/dist/${file}`,
    })

    const root = await navigator.storage.getDirectory()
    const dirHandle = await root.getDirectoryHandle('pro-gateway-pos', { create: true })
    const fileHandle = await dirHandle.getFileHandle('db.sqlite', { create: true })
    const file = await fileHandle.getFile()
    const buffer = await file.arrayBuffer()

    const db: SqlDb = buffer.byteLength > 0
      ? new sql.Database(new Uint8Array(buffer))
      : new sql.Database()

    db.run('PRAGMA journal_mode = WAL')
    db.run('PRAGMA foreign_keys = ON')

    const versionResult = db.exec('SELECT version FROM schema_version ORDER BY version DESC LIMIT 1')
    const currentVersion = versionResult.length > 0 ? (versionResult[0].values[0][0] as number) : 0

    if (currentVersion < SCHEMA_VERSION) {
      db.run(CREATE_TABLES_SQL)
      db.run('INSERT INTO schema_version (version, applied_at) VALUES (?, ?)', [SCHEMA_VERSION, new Date().toISOString()])
      await this.save(db, dirHandle)
    }

    this.db = db
  }

  private async save(db: SqlDb, dirHandle: FileSystemDirectoryHandle): Promise<void> {
    const data = db.export()
    const fileHandle = await dirHandle.getFileHandle('db.sqlite', { create: true })
    const writable = await fileHandle.createWritable()
    await writable.write(data.buffer as ArrayBuffer)
    await writable.close()
  }

  async getAll<T>(table: string, filters?: Record<string, unknown>): Promise<T[]> {
    this.ensureInitialized()

    let sql = `SELECT * FROM ${table}`
    const params: unknown[] = []

    if (filters) {
      const conditions = Object.entries(filters)
        .filter(([, value]) => value !== undefined && value !== null)
        .map(([key, value]) => {
          params.push(value)
          return `${key} = ?`
        })
        .join(' AND ')

      if (conditions) {
        sql += ` WHERE ${conditions}`
      }
    }

    const result = this.db!.exec(sql, params)
    if (result.length === 0) return []

    const columns = result[0].columns
    return result[0].values.map(row => {
      const obj: Record<string, unknown> = {}
      columns.forEach((col: string, i: number) => {
        obj[col] = row[i]
      })
      return obj as T
    })
  }

  async getById<T>(table: string, id: string | number): Promise<T | null> {
    this.ensureInitialized()

    const result = this.db!.exec(`SELECT * FROM ${table} WHERE id = ?`, [id])
    if (result.length === 0 || result[0].values.length === 0) return null

    const columns = result[0].columns
    const row = result[0].values[0]
    const obj: Record<string, unknown> = {}
    columns.forEach((col: string, i: number) => {
      obj[col] = row[i]
    })
    return obj as T
  }

  async insert<T extends Record<string, unknown>>(table: string, data: T): Promise<T> {
    this.ensureInitialized()

    const columns = Object.keys(data)
    const values = Object.values(data)
    const placeholders = columns.map(() => '?').join(', ')

    this.db!.run(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`, values)
    return data
  }

  async update<T extends Record<string, unknown>>(table: string, id: string | number, data: Partial<T>): Promise<T> {
    this.ensureInitialized()

    const columns = Object.keys(data)
    const values = Object.values(data)
    const setClause = columns.map(col => `${col} = ?`).join(', ')

    this.db!.run(`UPDATE ${table} SET ${setClause} WHERE id = ?`, [...values, id])
    return { ...data, id } as unknown as T
  }

  async delete(table: string, id: string | number): Promise<void> {
    this.ensureInitialized()
    this.db!.run(`DELETE FROM ${table} WHERE id = ?`, [id])
  }

  async execute(sql: string, params?: unknown[]): Promise<unknown> {
    this.ensureInitialized()
    return this.db!.exec(sql, params)
  }

  async transaction<T>(fn: () => Promise<T>): Promise<T> {
    this.ensureInitialized()
    this.db!.run('BEGIN TRANSACTION')
    try {
      const result = await fn()
      this.db!.run('COMMIT')
      return result
    } catch (error) {
      this.db!.run('ROLLBACK')
      throw error
    }
  }

  async close(): Promise<void> {
    if (this.db) {
      this.db.close()
      this.db = null
    }
  }

  private ensureInitialized(): void {
    if (!this.db) {
      throw new Error('Database not initialized. Call init() first.')
    }
  }
}
