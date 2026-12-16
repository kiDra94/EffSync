import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const replaceMock = vi.fn()

const route = { path: '/reset-password', query: {}, hash: '#token=reset.jwt' }
vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn(), replace: replaceMock }),
  useRoute: () => route,
}))

const setNewPassword = vi.hoisted(() => vi.fn())
const logout = vi.hoisted(() => vi.fn())
const useResetToken = vi.hoisted(() => vi.fn())
// M25: the view sets the password through the store
vi.mock('@/stores/authStore', () => ({
  useAuthStore: () => ({ token: null, setNewPassword, logout, useResetToken }),
}))

// M12, #149: the reset link carries a reset token, which starts no session and
// is held in memory only
describe('ResetPasswordView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    route.hash = '#token=reset.jwt'
  })

  it('hands the reset token to the store and stores nothing', async () => {
    const { default: ResetPasswordView } = await import('./ResetPasswordView.vue')
    mount(ResetPasswordView, { global: { stubs: { RouterLink: true } } })
    await flushPromises()

    expect(useResetToken).toHaveBeenCalledWith('reset.jwt')
    expect(localStorage.length).toBe(0)
  })

  // M13: the same rules as the backend and the registration, 7 to 32 characters
  it.each(['kurz12', 'x'.repeat(33)])('rejects the password %s before sending it', async (password) => {
    const { default: ResetPasswordView } = await import('./ResetPasswordView.vue')
    const wrapper = mount(ResetPasswordView, { global: { stubs: { RouterLink: true } } })
    await flushPromises()

    const [first, second] = wrapper.findAll('input[type=password]')
    await first.setValue(password)
    await second.setValue(password)
    await wrapper.find('form').trigger('submit')

    expect(setNewPassword).not.toHaveBeenCalled()
    expect(wrapper.text()).toMatch(/7 bis 32 Zeichen/)
  })

  // #179 (D3): "Google hat bestätigt" only after the Google check, not after
  // the link from the reset mail
  it('names no Google check after the link from the mail', async () => {
    const { default: ResetPasswordView } = await import('./ResetPasswordView.vue')
    const wrapper = mount(ResetPasswordView, { global: { stubs: { RouterLink: true } } })
    await flushPromises()

    expect(wrapper.text()).toContain('Wähle ein neues Passwort für dein Konto.')
    expect(wrapper.text()).not.toContain('Google hat bestätigt')
  })

  it('says that Google confirmed the user after the Google check', async () => {
    route.hash = '#token=reset.jwt&via=google'
    const { default: ResetPasswordView } = await import('./ResetPasswordView.vue')
    const wrapper = mount(ResetPasswordView, { global: { stubs: { RouterLink: true } } })
    await flushPromises()

    expect(useResetToken).toHaveBeenCalledWith('reset.jwt')
    expect(wrapper.text()).toContain('Google hat bestätigt, dass du es bist.')
    expect(wrapper.text()).not.toContain('Wähle ein neues Passwort für dein Konto.')
  })

  // #147 FE6: without a valid link nothing was confirmed
  it('says the link is invalid and claims no confirmation without a token', async () => {
    route.hash = ''
    const { default: ResetPasswordView } = await import('./ResetPasswordView.vue')
    const wrapper = mount(ResetPasswordView, { global: { stubs: { RouterLink: true } } })
    await flushPromises()

    expect(wrapper.find('[role="alert"]').text()).toContain('Der Link ist ungültig oder abgelaufen.')
    expect(wrapper.text()).not.toContain('Google hat bestätigt')
  })

  it('shows the success before it signs out and goes to the login', async () => {
    vi.useFakeTimers()
    setNewPassword.mockResolvedValue({})
    const { default: ResetPasswordView } = await import('./ResetPasswordView.vue')
    const wrapper = mount(ResetPasswordView, { global: { stubs: { RouterLink: true } } })
    await flushPromises()
    const [first, second] = wrapper.findAll('input[type=password]')
    await first.setValue('neuesPasswort1')
    await second.setValue('neuesPasswort1')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('[role="status"]').text()).toContain('Passwort geändert.')
    expect(logout).not.toHaveBeenCalled()
    vi.advanceTimersByTime(2500)
    expect(logout).toHaveBeenCalled()
    vi.useRealTimers()
  })

  it('translates its messages again when the language changes', async () => {
    route.hash = ''
    const { setLocale } = await import('@/i18n')
    const { default: ResetPasswordView } = await import('./ResetPasswordView.vue')
    const wrapper = mount(ResetPasswordView, { global: { stubs: { RouterLink: true } } })
    await flushPromises()
    setLocale('en')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').text()).toContain('The link is invalid or has expired.')
    setLocale('de')
  })
})
