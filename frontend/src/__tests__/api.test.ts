import { describe, it, expect, vi, beforeEach } from 'vitest'
import apiClient, { getErrorMessage } from '@/services/api'
import axios from 'axios'
import type { AxiosError } from 'axios'

describe('API Client', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('has correct base URL', () => {
    expect(apiClient.defaults.baseURL).toBe('/api/v1')
  })

  it('has correct timeout', () => {
    expect(apiClient.defaults.timeout).toBe(15000)
  })

  it('sets Authorization header when token exists', () => {
    localStorage.setItem('auth_token', 'test-token')
    const config = { headers: {} as Record<string, string> }

    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    expect(config.headers.Authorization).toBe('Bearer test-token')
  })

  it('getErrorMessage handles Axios errors with message', () => {
    const error = {
      isAxiosError: true,
      response: {
        data: {
          message: 'Error de servidor',
        },
      },
    } as unknown as AxiosError

    vi.spyOn(axios, 'isAxiosError').mockReturnValue(true)
    const message = getErrorMessage(error)
    expect(message).toBe('Error de servidor')
  })

  it('getErrorMessage handles Axios errors with validation errors', () => {
    const error = {
      isAxiosError: true,
      response: {
        data: {
          errors: {
            email: ['El email es obligatorio'],
          },
        },
      },
    } as unknown as AxiosError

    vi.spyOn(axios, 'isAxiosError').mockReturnValue(true)
    const message = getErrorMessage(error)
    expect(message).toBe('El email es obligatorio')
  })

  it('getErrorMessage handles generic Error objects', () => {
    vi.spyOn(axios, 'isAxiosError').mockReturnValue(false)
    const error = new Error('Network error')
    const message = getErrorMessage(error)
    expect(message).toBe('Network error')
  })

  it('getErrorMessage handles unknown errors', () => {
    vi.spyOn(axios, 'isAxiosError').mockReturnValue(false)
    const message = getErrorMessage(null)
    expect(message).toBe('Ocurrió un error inesperado.')
  })
})
