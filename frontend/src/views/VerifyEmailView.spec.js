import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const replaceMock = vi.fn()
const route = { path: '/verify-email', query: {}, hash: '' }
vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn(), replace: replaceMock }),
  useRoute: () => route,
}))

const verifyEmail = vi.hoisted(() => vi.fn())
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => ({ verifyEmail }) }))

import VerifyEmailView from './VerifyEmailView.vue'

// #174 SR10: the confirmation mail's link, with the token in the fragment
describe('VerifyEmailView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    route.hash = '#token=verify.jwt'
  })

  const mountIt = async () => {
    const wrapper = mount(VerifyEmailView, { global: { stubs: { RouterLink: true } } })
    await flushPromises()
    return wrapper
  }

  it('confirms with the token and takes it out of the address bar', async () => {
    verifyEmail.mockResolvedValue()
    const wrapper = await mountIt()
    expect(verifyEmail).toHaveBeenCalledWith('verify.jwt')
    expect(replaceMock).toHaveBeenCalledWith({ path: '/verify-email', query: {}, hash: '' })
    expect(wrapper.find('[data-test="verify-done"]').text()).toContain('ist bestätigt')
  })

  it('explains an invalid or expired link (401)', async () => {
    verifyEmail.mockRejectedValue({ response: { status: 401 } })
    const wrapper = await mountIt()
    expect(wrapper.find('[data-test="verify-bad"]').text()).toContain('ungültig oder abgelaufen')
    expect(wrapper.find('[data-test="verify-done"]').exists()).toBe(false)
  })

  it('sends nothing without a token', async () => {
    route.hash = ''
    const wrapper = await mountIt()
    expect(verifyEmail).not.toHaveBeenCalled()
    expect(wrapper.find('[data-test="verify-bad"]').exists()).toBe(true)
  })

  it('asks to try later when the server fails', async () => {
    verifyEmail.mockRejectedValue({ response: { status: 500 } })
    const wrapper = await mountIt()
    expect(wrapper.find('[data-test="verify-failed"]').exists()).toBe(true)
  })
})
