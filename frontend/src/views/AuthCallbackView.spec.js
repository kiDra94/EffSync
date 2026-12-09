import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '@/stores/authStore'

const pushMock = vi.fn()
const replaceMock = vi.fn()

const routeMock = {
  path: '/auth-callback',
  hash: '',
  query: {},
}

const refreshSession = vi.fn()

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: pushMock, replace: replaceMock }),
  useRoute: () => routeMock,
}))

// M25: the real store (the view reaches the API through it), on a mocked API
vi.mock('@/stores/authStore', async () => vi.importActual('@/stores/authStore'))
const appRouter = vi.hoisted(() => ({ push: vi.fn() }))
vi.mock('@/router', () => ({ default: appRouter }))
vi.mock('@/stores/useSocket', () => ({ useSocket: () => ({ connect: vi.fn(), disconnect: vi.fn() }) }))
vi.mock('@/stores/searchStore', () => ({ useSearchStore: () => ({ ensureLoaded: vi.fn(), reset: vi.fn() }) }))
vi.mock('@/stores/settingsStore', () => ({ useSettingsStore: () => ({ load: vi.fn(), reset: vi.fn() }) }))
vi.mock('@/stores/entities/avatarStore', () => ({ useAvatarStore: () => ({ reset: vi.fn() }) }))
const logoutApi = vi.fn()
vi.mock('@/api/authService', () => ({ authApi: { logout: (...args) => logoutApi(...args) } }))
vi.mock('@/api/httpClient', () => ({ refreshSession: (...args) => refreshSession(...args) }))

let authStoreMock

// decision Q9 (M9), #149: the Google callback sets the httpOnly refresh cookie
// and redirects here; the view takes the session from the cookie, and the
// router guard loads the user on the way to the dashboard
describe('AuthCallbackView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    routeMock.hash = ''
    routeMock.query = {}
    localStorage.clear()
    sessionStorage.clear()
    setActivePinia(createPinia())
    authStoreMock = useAuthStore()
    window.history.replaceState(null, '', '/auth-callback')
  })

  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  const mountView = async () => {
    const { default: AuthCallbackView } = await import('./AuthCallbackView.vue')
    mount(AuthCallbackView)
    await flushPromises()
  }

  it('takes the session from the refresh cookie and navigates to the dashboard', async () => {
    refreshSession.mockResolvedValue('cookie.access')

    await mountView()

    expect(refreshSession).toHaveBeenCalledTimes(1)
    expect(authStoreMock.token).toBe('cookie.access')
    expect(pushMock).toHaveBeenCalledWith({ name: 'Dashboard' })
    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
  })

  it('never uses a token from the URL and removes it from the address bar', async () => {
    routeMock.hash = '#token=oauth.jwt.token&refreshToken=oauth-refresh'
    refreshSession.mockResolvedValue('cookie.access')

    await mountView()

    // through vue-router, so it doesn't write the token back into the history on push
    expect(replaceMock).toHaveBeenCalledWith({ path: '/auth-callback', query: {}, hash: '' })
    expect(authStoreMock.token).toBe('cookie.access')
  })

  // #147 FE6: the login page then says that the Google sign-in failed
  it('redirects to the login when the cookie brings no session', async () => {
    routeMock.hash = '#token=oauth.jwt.token'
    refreshSession.mockRejectedValue(Object.assign(new Error('401'), { sessionEnded: true }))

    await mountView()

    expect(authStoreMock.token).toBeNull()
    expect(pushMock).toHaveBeenCalledWith({ name: 'Login', query: { error: 'google' } })
  })

  // review M32: with 2FA on, the Google callback carries a challenge, no token
  it('hands a 2FA challenge to the login page and loads no profile', async () => {
    routeMock.hash = '#challenge=google.challenge'

    await mountView()

    // #149 CK3: in the store's memory, not sessionStorage
    expect(authStoreMock.takeTwoFactorChallenge()).toBe('google.challenge')
    expect(sessionStorage.length).toBe(0)
    expect(refreshSession).not.toHaveBeenCalled()
    expect(authStoreMock.token).toBeNull()
    expect(pushMock).toHaveBeenCalledWith({ name: 'Login' })
  })

  // CK2 review: another user's session still in this browser (its cookie)
  // must not swallow the code step: it ends, then the login asks for the code
  it('ends an earlier session before the 2FA code step', async () => {
    routeMock.hash = '#challenge=google.challenge'
    authStoreMock.token = 'old.session'
    logoutApi.mockResolvedValue({})

    await mountView()

    expect(logoutApi).toHaveBeenCalledTimes(1)
    expect(authStoreMock.token).toBeNull()
    expect(appRouter.push).toHaveBeenCalledWith({ name: 'Login' })
    expect(authStoreMock.takeTwoFactorChallenge()).toBe('google.challenge')
  })

  // #147 FE6: the loading state while the sign-in completes
  it('shows that the sign-in is being completed', async () => {
    window.location.hash = ''
    refreshSession.mockReturnValue(new Promise(() => {}))
    const { default: AuthCallbackView } = await import('./AuthCallbackView.vue')
    const wrapper = mount(AuthCallbackView, { global: { stubs: { RouterLink: true } } })
    expect(wrapper.find('[role="status"]').text()).toBe('Anmeldung wird abgeschlossen …')
  })
})
