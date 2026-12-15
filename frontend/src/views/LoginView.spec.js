import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { API_URL } from '@/config/urls'

const pushMock = vi.fn()
const loginMock = vi.fn()
const completeMock = vi.fn()

const route = { query: {} }
const replaceMock = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({ push: pushMock, replace: replaceMock }),
  useRoute: () => route,
}))

const pendingChallenge = { value: null }
vi.mock('@/stores/authStore', () => ({
  useAuthStore: () => ({
    login: loginMock,
    completeTwoFactorLogin: completeMock,
    takeTwoFactorChallenge: () => {
      const challenge = pendingChallenge.value
      pendingChallenge.value = null
      return challenge
    },
  }),
}))

describe('LoginView (Google OAuth)', () => {
  let originalLocation

  beforeEach(() => {
    vi.clearAllMocks()
    route.query = {}
    originalLocation = window.location
    delete window.location
    window.location = { href: 'https://effsync.example/login' }
  })

  afterEach(() => {
    window.location = originalLocation
  })

  it('redirectet auf Backend Google Auth endpoint bei Klick auf Google Button', async () => {
    const { default: LoginView } = await import('./LoginView.vue')

    const wrapper = mount(LoginView, {
      global: {
        stubs: {
          RouterLink: true,
        },
      },
    })

    const googleBtn = wrapper.find('[data-test="google"]')
    expect(googleBtn.exists()).toBe(true)

    await googleBtn.trigger('click')

    // M25: the backend's address comes from the one config module
    expect(window.location.href).toBe(`${API_URL}/auth/google`)
  })

  // T49 (M9): one field for username or e-mail, sent as `identifier`
  it('sends the username or e-mail address as identifier', async () => {
    loginMock.mockResolvedValue({})
    const { default: LoginView } = await import('./LoginView.vue')
    const wrapper = mount(LoginView, { global: { stubs: { RouterLink: true } } })

    await wrapper.find('input[autocomplete="username"]').setValue('felix@student.htl.at')
    await wrapper.find('input[type="password"]').setValue('password123')
    await wrapper.find('form').trigger('submit')

    expect(loginMock).toHaveBeenCalledWith(
      expect.objectContaining({ identifier: 'felix@student.htl.at', password: 'password123' }),
    )
  })

  // UC-01b (M32): the code after the password
  const signInWithPassword = async () => {
    const { default: LoginView } = await import('./LoginView.vue')
    const wrapper = mount(LoginView, { global: { stubs: { RouterLink: true } } })
    await wrapper.find('input[autocomplete="username"]').setValue('tzwei')
    await wrapper.find('input[type="password"]').setValue('password123')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    return wrapper
  }

  it('asks for the 2FA code after the password and signs in with it', async () => {
    loginMock.mockResolvedValue({ twoFactorRequired: true, challengeToken: 'challenge' })
    completeMock.mockResolvedValue({})
    const wrapper = await signInWithPassword()

    expect(pushMock).not.toHaveBeenCalled()
    const code = wrapper.find('input[autocomplete="one-time-code"]')
    expect(code.exists()).toBe(true)
    await code.setValue('123456')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(completeMock).toHaveBeenCalledWith('challenge', '123456')
    expect(pushMock).toHaveBeenCalledWith({ name: 'Dashboard' })
  })

  it('says so when the code is wrong (401) and keeps the code step', async () => {
    loginMock.mockResolvedValue({ twoFactorRequired: true, challengeToken: 'challenge' })
    completeMock.mockRejectedValue({ response: { status: 401 } })
    const wrapper = await signInWithPassword()

    await wrapper.find('input[autocomplete="one-time-code"]').setValue('000000')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.text()).toContain('Der Code ist falsch oder abgelaufen.')
    expect(wrapper.find('input[autocomplete="one-time-code"]').exists()).toBe(true)
    expect(pushMock).not.toHaveBeenCalled()
  })

  // review M32: the interceptor turns a 429 into an Error with its message
  it('shows the wait message after too many codes', async () => {
    loginMock.mockResolvedValue({ twoFactorRequired: true, challengeToken: 'challenge' })
    completeMock.mockRejectedValue(Object.assign(new Error('Zu viele Anfragen. Bitte warte kurz.'), { rateLimited: true }))
    const wrapper = await signInWithPassword()

    await wrapper.find('input[autocomplete="one-time-code"]').setValue('123456')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.text()).toContain('Zu viele Versuche. Bitte warte eine Minute.')
  })

  // #179 (finding 1, D1): five failed sign-ins lock the account for 15
  // minutes, which the page says instead of "a minute"
  it('says that the account is locked for 15 minutes', async () => {
    loginMock.mockRejectedValue(Object.assign(new Error('Zu viele Anfragen. Bitte warte kurz.'), {
      rateLimited: true,
      response: { status: 429, data: { error: 'ACCOUNT_LOCKED' } },
    }))
    const wrapper = await signInWithPassword()

    expect(wrapper.text()).toContain('Zu viele Fehlversuche für dieses Konto. Bitte warte 15 Minuten.')
    expect(wrapper.text()).not.toContain('Bitte warte eine Minute.')
  })

  // review M32: the Google callback hands a 2FA user's challenge over
  it('opens at the code step with a challenge from the Google callback', async () => {
    // #149 CK3: through the auth store's memory, not sessionStorage
    pendingChallenge.value = 'google.challenge'
    completeMock.mockResolvedValue({})
    const { default: LoginView } = await import('./LoginView.vue')
    const wrapper = mount(LoginView, { global: { stubs: { RouterLink: true } } })
    await flushPromises()

    expect(pendingChallenge.value).toBeNull()
    expect(sessionStorage.length).toBe(0)
    await wrapper.find('input[autocomplete="one-time-code"]').setValue('123456')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(completeMock).toHaveBeenCalledWith('google.challenge', '123456')
    expect(pushMock).toHaveBeenCalledWith({ name: 'Dashboard' })
  })

  // #147 FE4 (decision L2): before login the language is only this browser's
  it('offers the language on the login page without saving it on the server', async () => {
    const { default: LoginView } = await import('./LoginView.vue')
    const wrapper = mount(LoginView, { global: { stubs: { RouterLink: true } } })
    const languageSwitch = wrapper.findComponent({ name: 'LanguageSwitch' })
    expect(languageSwitch.exists()).toBe(true)
    expect(languageSwitch.props('local')).toBe(true)
  })

  // #147 FE6 (frames 9-2, 8-2)
  const mountLogin = async () => {
    const { default: LoginView } = await import('./LoginView.vue')
    const wrapper = mount(LoginView, { global: { stubs: { RouterLink: true } } })
    await flushPromises()
    return wrapper
  }

  it('greets with the heading and the line of the frame', async () => {
    const wrapper = await mountLogin()
    expect(wrapper.find('h1').text()).toBe('Anmelden')
    expect(wrapper.text()).toContain('Willkommen zurück bei EffSync')
  })

  it('labels both fields above them and accepts a username too (T49)', async () => {
    loginMock.mockResolvedValue({})
    const wrapper = await mountLogin()
    const labels = wrapper.findAll('label').map((l) => l.text())
    expect(labels).toEqual(['Benutzername oder E-Mail', 'Passwort'])
    await wrapper.find('input[autocomplete="username"]').setValue('ffuchs')
    await wrapper.find('input[autocomplete="current-password"]').setValue('password123')
    await wrapper.find('form').trigger('submit')
    expect(loginMock).toHaveBeenCalledWith(expect.objectContaining({ identifier: 'ffuchs' }))
  })

  it('names the Google button without a Google logo (I3)', async () => {
    const wrapper = await mountLogin()
    const google = wrapper.find('[data-test="google"]')
    expect(google.text()).toBe('Mit Google anmelden')
    expect(google.find('img').exists()).toBe(false)
    expect(google.html()).not.toMatch(/#4285F4|#EA4335/i)
  })

  it('asks for the code in one numeric field of six digits', async () => {
    loginMock.mockResolvedValue({ twoFactorRequired: true, challengeToken: 'challenge' })
    const wrapper = await signInWithPassword()
    const code = wrapper.findAll('input')
    expect(code).toHaveLength(1)
    expect(code[0].attributes('inputmode')).toBe('numeric')
    expect(code[0].attributes('maxlength')).toBe('6')
  })

  it('says why the login failed (401) next to the form', async () => {
    loginMock.mockRejectedValue({ response: { status: 401 } })
    const wrapper = await signInWithPassword()
    expect(wrapper.find('[role="alert"]').text()).toContain('Benutzername, E-Mail oder Passwort ist falsch.')
  })

  // #174 SR10: the password was right, the address isn't confirmed yet
  it('asks an unconfirmed account to confirm its address (403)', async () => {
    loginMock.mockRejectedValue({ response: { status: 403, data: { error: 'EMAIL_NOT_VERIFIED' } } })
    const wrapper = await signInWithPassword()
    expect(wrapper.find('[role="alert"]').text()).toContain('Bitte bestätige zuerst deine E-Mail-Adresse.')
    expect(pushMock).not.toHaveBeenCalled()
  })

  it('keeps another 403 generic', async () => {
    loginMock.mockRejectedValue({ response: { status: 403, data: { message: 'Origin' } } })
    const wrapper = await signInWithPassword()
    expect(wrapper.find('[role="alert"]').text()).not.toContain('bestätige')
  })

  it('shows a failed Google sign-in that came back from the callback', async () => {
    route.query = { error: 'google' }
    const wrapper = await mountLogin()
    expect(wrapper.find('[role="alert"]').text()).toContain('Die Anmeldung mit Google hat nicht geklappt.')
    // a reload doesn't show it again
    expect(replaceMock).toHaveBeenCalledWith({ query: {} })
  })

  // #152 decision C4: an account conflict says why trying again won't help
  it('explains a Google account that matches no free account', async () => {
    route.query = { error: 'google-account' }
    const wrapper = await mountLogin()
    const alert = wrapper.find('[role="alert"]').text()
    expect(alert).toContain('Dieses Google-Konto passt zu keinem freien Konto.')
    expect(alert).not.toContain('versuche es noch einmal')
    expect(replaceMock).toHaveBeenCalledWith({ query: {} })
  })

  it.each(['something', 'constructor'])('ignores the unknown error %s in the address', async (name) => {
    route.query = { error: name }
    const wrapper = await mountLogin()
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })

  it('says the server is not reachable instead of showing a raw network error', async () => {
    loginMock.mockRejectedValue(new Error('Network Error'))
    const wrapper = await signInWithPassword()
    const alert = wrapper.find('[role="alert"]').text()
    expect(alert).toContain('Der Server ist gerade nicht erreichbar.')
    expect(alert).not.toContain('Network Error')
  })
})
