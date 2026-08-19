const LOCK_NAME = 'pro-gateway-pos-lock'
const LOCK_TIMEOUT_MS = 5000

let lockHeld = false

export async function acquireTabLock(): Promise<boolean> {
  if (lockHeld) return true

  if ('locks' in navigator) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), LOCK_TIMEOUT_MS)

      const result = await navigator.locks.request(
        LOCK_NAME,
        { mode: 'exclusive', signal: controller.signal },
        () => true
      )
      clearTimeout(timeoutId)
      lockHeld = result
      return result
    } catch {
      return false
    }
  }

  // Fallback: localStorage-based lock
  const lockKey = `${LOCK_NAME}-${Date.now()}`
  const now = Date.now()
  const existingLock = localStorage.getItem(LOCK_NAME)

  if (existingLock) {
    const lockData = JSON.parse(existingLock) as { timestamp: number; lockKey: string }
    if (now - lockData.timestamp < LOCK_TIMEOUT_MS) {
      return false
    }
  }

  localStorage.setItem(LOCK_NAME, JSON.stringify({ timestamp: now, lockKey }))
  lockHeld = true

  // Verify we still hold the lock (race condition protection)
  const verifyLock = localStorage.getItem(LOCK_NAME)
  if (verifyLock) {
    const verifyData = JSON.parse(verifyLock) as { lockKey: string }
    if (verifyData.lockKey !== lockKey) {
      lockHeld = false
      return false
    }
  }

  return true
}

export function releaseTabLock(): void {
  lockHeld = false
  if (!('locks' in navigator)) {
    localStorage.removeItem(LOCK_NAME)
  }
}

export function isTabLockAvailable(): boolean {
  return 'locks' in navigator
}

export async function withTabLock<T>(fn: () => Promise<T>): Promise<T> {
  const acquired = await acquireTabLock()
  if (!acquired) {
    throw new Error('Another POS tab is already open. Close other tabs to use POS.')
  }
  try {
    return await fn()
  } finally {
    releaseTabLock()
  }
}
