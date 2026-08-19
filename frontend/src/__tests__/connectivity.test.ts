import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { useConnectivity } from '@/composables/useConnectivity'

const TestComponent = defineComponent({
  setup() {
    const { status, lastCheck, checkHealth } = useConnectivity()
    return { status, lastCheck, checkHealth }
  },
  template: '<div>{{ status }}</div>',
})

describe('useConnectivity', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('initializes with unknown status', () => {
    const wrapper = mount(TestComponent)
    expect(wrapper.text()).toBe('unknown')
  })

  it('renders status in template', () => {
    const wrapper = mount(TestComponent)
    const text = wrapper.text()
    expect(['unknown', 'online', 'offline', 'degraded']).toContain(text)
  })

  it('provides checkHealth function', () => {
    const wrapper = mount(TestComponent)
    const vm = wrapper.vm as any
    expect(typeof vm.checkHealth).toBe('function')
  })
})
