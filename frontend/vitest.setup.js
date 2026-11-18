import { afterEach, beforeEach, vi } from 'vitest'
import { cleanup } from '@testing-library/vue'
import { createPinia, setActivePinia } from 'pinia'
import { config } from '@vue/test-utils'
import { i18n } from '@/i18n'

// #147 FE4: every component test runs with i18n in German (the default), so
// assertions on German text keep working
config.global.plugins.push(i18n)

// M25 (decision Q19): components read through stores, so every test has a
// fresh Pinia; a spec may still set its own or mock a store
beforeEach(() => {
  setActivePinia(createPinia())
})

afterEach(() => {
  cleanup()
})

vi.mock('@/stores/authStore', async () => {
  const { ref } = await vi.importActual('vue')
  return {
    useAuthStore: vi.fn(() => ({
      token: ref('fake-token-123'),
      userId: ref(1),
      logout: vi.fn()
    }))
  }
})
