import { describe, it, expect } from 'vitest'
import { detectStorageEngine } from '@/offline/detector'

describe('detectStorageEngine', () => {
  it('should return a valid storage engine', async () => {
    const engine = await detectStorageEngine()
    expect(['opfs', 'indexeddb', 'memory']).toContain(engine)
  })

  it('should return memory in test environment', async () => {
    const engine = await detectStorageEngine()
    expect(engine).toBe('memory')
  })
})
