import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '@/stores/auth'

describe('Auth Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('starts unauthenticated', () => {
    const store = useAuthStore()
    expect(store.isAuthenticated).toBe(false)
    expect(store.user).toBeNull()
    expect(store.token).toBeNull()
  })

  it('initializes from localStorage', () => {
    const mockUser = {
      id: 1,
      name: 'Test User',
      email: 'test@example.com',
      role: 'admin' as const,
      is_active: true,
      phone: null,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    }
    localStorage.setItem('auth_token', 'test-token')
    localStorage.setItem('auth_user', JSON.stringify(mockUser))

    const store = useAuthStore()
    store.initialize()

    expect(store.isAuthenticated).toBe(true)
    expect(store.user).toEqual(mockUser)
    expect(store.token).toBe('test-token')
  })

  it('computes isAdmin correctly', () => {
    const store = useAuthStore()
    store.user = {
      id: 1,
      name: 'Admin',
      email: 'admin@example.com',
      role: 'admin',
      is_active: true,
      phone: null,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    }

    expect(store.isAdmin).toBe(true)
    expect(store.isCashier).toBe(false)
  })

  it('computes isCashier correctly', () => {
    const store = useAuthStore()
    store.user = {
      id: 1,
      name: 'Cashier',
      email: 'cashier@example.com',
      role: 'cashier',
      is_active: true,
      phone: null,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    }

    expect(store.isCashier).toBe(true)
    expect(store.isAdmin).toBe(false)
  })

  it('logout clears state and localStorage', async () => {
    const store = useAuthStore()
    store.user = {
      id: 1,
      name: 'Test',
      email: 'test@example.com',
      role: 'admin',
      is_active: true,
      phone: null,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    }
    store.token = 'test-token'
    localStorage.setItem('auth_token', 'test-token')
    localStorage.setItem('auth_user', JSON.stringify(store.user))

    await store.logout()

    expect(store.isAuthenticated).toBe(false)
    expect(store.user).toBeNull()
    expect(store.token).toBeNull()
    expect(localStorage.getItem('auth_token')).toBeNull()
    expect(localStorage.getItem('auth_user')).toBeNull()
  })
})
