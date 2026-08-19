import type { LocalDatabase, StorageEngine } from './types'
import { detectStorageEngine } from './detector'
import { SCHEMA_VERSION, CREATE_TABLES_SQL } from './schema'
import { OpfsDatabase } from './engines/opfs'
import { IndexedDBDatabase } from './engines/indexeddb'
import { MemoryDatabase } from './engines/memory'

export async function createDatabase(): Promise<LocalDatabase> {
  const engine = await detectStorageEngine()

  switch (engine) {
    case 'opfs':
      return new OpfsDatabase()
    case 'indexeddb':
      return new IndexedDBDatabase()
    case 'memory':
      return new MemoryDatabase()
  }
}

export { SCHEMA_VERSION, CREATE_TABLES_SQL }
export type { LocalDatabase, StorageEngine }
