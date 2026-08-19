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
  private dirHandle: FileSystemDirectoryHandle | null = null
  private inTransaction = false

  async init(): Promise<void> {
    const sqlPromise = import('sql.js')
    const SQL = await sqlPromise
    const sql = await SQL.default({
      locateFile: (file: string) => `/wasm/${file}`,
    })

    const root = await navigator.storage.getDirectory()
    const dirHandle = await root.getDirectoryHandle('pro-gateway-pos', { create: true })
    const fileHandle = await dirHandle.getFileHandle('db.sqlite', { create: true })
    const file = await fileHandle.getFile()
    const buffer = await file.arrayBuffer()

    const db: SqlDb = buffer.byteLength > 0
      ? new sql.Database(new Uint8Array(buffer))
      : new sql.Database()

    db.run('PRAGMA foreign_keys = ON')

    let currentVersion = 0
    try {
      const versionResult = db.exec('SELECT version FROM schema_version ORDER BY version DESC LIMIT 1')
      if (versionResult.length > 0 && versionResult[0].values.length > 0) {
        currentVersion = versionResult[0].values[0][0] as number
      }
    } catch {
      currentVersion = 0
    }

    if (currentVersion === 0) {
      db.run(CREATE_TABLES_SQL)
      db.run('INSERT INTO schema_version (version, applied_at) VALUES (?, ?)', [SCHEMA_VERSION, new Date().toISOString()])
      await this.persist(db, dirHandle)
    } else if (currentVersion < SCHEMA_VERSION) {
      await this.runMigrations(db, dirHandle, currentVersion)
    } else if (currentVersion > SCHEMA_VERSION) {
      db.close()
      throw new Error(`Incompatible local database version: ${currentVersion}. App version: ${SCHEMA_VERSION}. Update the app or clear local data.`)
    }

    this.db = db
    this.dirHandle = dirHandle
  }

  private async runMigrations(db: SqlDb, dirHandle: FileSystemDirectoryHandle, fromVersion: number): Promise<void> {
    const migrations = getMigrations()
    let currentVersion = fromVersion

    for (const migration of migrations) {
      if (migration.from === currentVersion) {
        db.run(migration.sql)
        db.run('UPDATE schema_version SET applied_at = ? WHERE version = ?', [new Date().toISOString(), migration.to])
        if (db.exec('SELECT COUNT(*) as cnt FROM schema_version WHERE version = ?', [migration.to])[0].values[0][0] === 0) {
          db.run('INSERT INTO schema_version (version, applied_at) VALUES (?, ?)', [migration.to, new Date().toISOString()])
        }
        currentVersion = migration.to
      }
    }

    await this.persist(db, dirHandle)
  }

  private async persist(db: SqlDb, dirHandle: FileSystemDirectoryHandle): Promise<void> {
    const data = db.export()

    const tempHandle = await dirHandle.getFileHandle('db.sqlite.tmp', { create: true })
    const tempWritable = await tempHandle.createWritable()
    await tempWritable.write(data.buffer as ArrayBuffer)
    await tempWritable.close()

    const mainHandle = await dirHandle.getFileHandle('db.sqlite', { create: true })
    const mainWritable = await mainHandle.createWritable()
    await mainWritable.write(data.buffer as ArrayBuffer)
    await mainWritable.close()

    try {
      await dirHandle.removeEntry('db.sqlite.tmp')
    } catch {
      // tmp file may not exist on first run — acceptable
    }
  }

  private async persistIfNeeded(): Promise<void> {
    if (!this.inTransaction && this.db && this.dirHandle) {
      await this.persist(this.db, this.dirHandle)
    }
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
    await this.persistIfNeeded()
    return data
  }

  async update<T extends Record<string, unknown>>(table: string, id: string | number, data: Partial<T>): Promise<T> {
    this.ensureInitialized()

    const columns = Object.keys(data)
    const values = Object.values(data)
    const setClause = columns.map(col => `${col} = ?`).join(', ')

    this.db!.run(`UPDATE ${table} SET ${setClause} WHERE id = ?`, [...values, id])
    await this.persistIfNeeded()
    return { ...data, id } as unknown as T
  }

  async delete(table: string, id: string | number): Promise<void> {
    this.ensureInitialized()
    this.db!.run(`DELETE FROM ${table} WHERE id = ?`, [id])
    await this.persistIfNeeded()
  }

  async execute(sql: string, params?: unknown[]): Promise<unknown> {
    this.ensureInitialized()
    const result = this.db!.exec(sql, params)
    await this.persistIfNeeded()
    return result
  }

  async transaction<T>(fn: () => Promise<T>): Promise<T> {
    this.ensureInitialized()
    this.db!.run('BEGIN TRANSACTION')
    this.inTransaction = true
    try {
      const result = await fn()
      this.db!.run('COMMIT')
      this.inTransaction = false
      if (this.dirHandle) {
        await this.persist(this.db!, this.dirHandle)
      }
      return result
    } catch (error) {
      this.db!.run('ROLLBACK')
      this.inTransaction = false
      throw error
    }
  }

  async close(): Promise<void> {
    if (this.db) {
      this.db.close()
      this.db = null
      this.dirHandle = null
    }
  }

  private ensureInitialized(): void {
    if (!this.db) {
      throw new Error('Database not initialized. Call init() first.')
    }
  }
}

interface Migration {
  from: number
  to: number
  sql: string
}

function getMigrations(): Migration[] {
  return [
    {
      from: 1,
      to: 2,
      sql: '-- Future migration example\n-- ALTER TABLE products ADD COLUMN barcode TEXT;',
    },
  ]
}
