import { ref, onMounted, onUnmounted } from 'vue'
import { authService } from '@/services/auth.service'
import type { ConnectionStatus } from '@/types/models'

export function useConnectivity() {
  const status = ref<ConnectionStatus>('unknown')
  const lastCheck = ref<Date | null>(null)
  let intervalId: ReturnType<typeof setInterval> | null = null

  async function checkHealth(): Promise<boolean> {
    try {
      await authService.healthCheck()
      status.value = navigator.onLine ? 'online' : 'degraded'
      lastCheck.value = new Date()
      return true
    } catch {
      status.value = navigator.onLine ? 'degraded' : 'offline'
      lastCheck.value = new Date()
      return false
    }
  }

  function updateOnlineStatus() {
    if (navigator.onLine) {
      checkHealth()
    } else {
      status.value = 'offline'
      lastCheck.value = new Date()
    }
  }

  function startMonitoring() {
    updateOnlineStatus()
    window.addEventListener('online', updateOnlineStatus)
    window.addEventListener('offline', updateOnlineStatus)
    intervalId = setInterval(checkHealth, 30000)
  }

  function stopMonitoring() {
    window.removeEventListener('online', updateOnlineStatus)
    window.removeEventListener('offline', updateOnlineStatus)
    if (intervalId) {
      clearInterval(intervalId)
      intervalId = null
    }
  }

  onMounted(startMonitoring)
  onUnmounted(stopMonitoring)

  return {
    status,
    lastCheck,
    checkHealth,
  }
}
