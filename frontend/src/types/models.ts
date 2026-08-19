export interface User {
  id: number
  name: string
  email: string
  role: 'admin' | 'cashier'
  is_active: boolean
  phone: string | null
  created_at: string
  updated_at: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthResponse {
  success: boolean
  data: {
    user: User
    token: string
  }
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface ApiError {
  success: boolean
  message: string
  errors?: Record<string, string[]>
}

export type ConnectionStatus = 'online' | 'offline' | 'unknown' | 'syncing' | 'error' | 'degraded'
