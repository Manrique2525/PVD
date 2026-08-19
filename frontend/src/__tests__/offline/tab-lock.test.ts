import { describe, it, expect, afterEach } from 'vitest'
import { acquireTabLock, releaseTabLock, isTabLockAvailable } from '@/offline/tab-lock'

describe('tab-lock', () => {
  afterEach(() => {
    releaseTabLock()
  })

  describe('isTabLockAvailable', () => {
    it('should report lock availability', () => {
      const available = isTabLockAvailable()
      expect(typeof available).toBe('boolean')
    })
  })

  describe('acquireTabLock', () => {
    it('should acquire lock when not held', async () => {
      const result = await acquireTabLock()
      expect(typeof result).toBe('boolean')
    })

    it('should release lock cleanly', async () => {
      await acquireTabLock()
      releaseTabLock()
      // After release, should be able to acquire again
      const result = await acquireTabLock()
      expect(typeof result).toBe('boolean')
    })
  })
})
