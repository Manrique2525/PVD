import type { StorageEngine } from './types'

export async function detectStorageEngine(): Promise<StorageEngine> {
  if (await testOpfs()) {
    return 'opfs'
  }

  if (testIndexedDB()) {
    return 'indexeddb'
  }

  if (typeof globalThis !== 'undefined' && (globalThis as Record<string, unknown>).__PRODUCTION__) {
    console.error(
      '[PRO GATEWAY POS] CRITICAL: No persistent storage available. ' +
      'Offline operations will NOT survive page reload. ' +
      'POS should not operate offline in this state.'
    )
  }

  return 'memory'
}

async function testOpfs(): Promise<boolean> {
  try {
    if (!navigator.storage?.getDirectory) {
      return false
    }
    const root = await navigator.storage.getDirectory()
    const handle = await root.getFileHandle('pro-gateway-test', { create: true })
    await handle.createWritable().then(async (w) => { await w.close() })
    await root.removeEntry('pro-gateway-test')
    return true
  } catch {
    return false
  }
}

function testIndexedDB(): boolean {
  try {
    return typeof indexedDB !== 'undefined'
  } catch {
    return false
  }
}

export async function getStorageInfo(): Promise<{
  engine: StorageEngine
  persisted: boolean
  usage: number | null
  quota: number | null
}> {
  const engine = await detectStorageEngine()
  let persisted = false
  let usage: number | null = null
  let quota: number | null = null

  if (navigator.storage?.estimate) {
    const estimate = await navigator.storage.estimate()
    usage = estimate.usage ?? null
    quota = estimate.quota ?? null
  }

  if (navigator.storage?.persist) {
    persisted = await navigator.storage.persist()
  }

  return { engine, persisted, usage, quota }
}
