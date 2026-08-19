import apiClient from './api'
import type { AuthResponse, User } from '@/types/models'

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', { email, password })
    return data
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout')
  },

  async me(): Promise<User> {
    const { data } = await apiClient.get<{ success: boolean; data: User }>('/auth/me')
    return data.data
  },

  async healthCheck(): Promise<{ status: string }> {
    const { data } = await apiClient.get<{ status: string }>('/health')
    return data
  },
}
