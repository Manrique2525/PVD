import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '@/views/auth/LoginView.vue'

describe('LoginView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('renders login form', () => {
    const wrapper = mount(LoginView, {
      global: {
        plugins: [
          createRouter({
            history: createWebHistory(),
            routes: [{ path: '/', component: { template: '<div />' } }],
          }),
        ],
      },
    })

    expect(wrapper.text()).toContain('PRO GATEWAY POS')
    expect(wrapper.text()).toContain('Iniciar sesión')
    expect(wrapper.find('input[type="email"]').exists()).toBe(true)
    expect(wrapper.find('input[type="password"]').exists()).toBe(true)
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true)
  })

  it('has email and password input fields', () => {
    const wrapper = mount(LoginView, {
      global: {
        plugins: [
          createRouter({
            history: createWebHistory(),
            routes: [{ path: '/', component: { template: '<div />' } }],
          }),
        ],
      },
    })

    const emailInput = wrapper.find('input[type="email"]')
    const passwordInput = wrapper.find('input[type="password"]')

    expect(emailInput.exists()).toBe(true)
    expect(passwordInput.exists()).toBe(true)
    expect(emailInput.attributes('name')).toBe('email')
    expect(passwordInput.attributes('name')).toBe('password')
  })

  it('submit button has correct text', async () => {
    const wrapper = mount(LoginView, {
      global: {
        plugins: [
          createRouter({
            history: createWebHistory(),
            routes: [{ path: '/', component: { template: '<div />' } }],
          }),
        ],
      },
    })

    const button = wrapper.find('button[type="submit"]')
    expect(button.text()).toContain('Ingresar')
  })
})
