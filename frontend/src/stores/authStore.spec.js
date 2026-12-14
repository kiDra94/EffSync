import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const authApi = vi.hoisted(() => ({
  login: vi.fn(),
  verifyTwoFactor: vi.fn(),
  changePassword: vi.fn(),
  forgotPassword: vi.fn(),
  setNewPassword: vi.fn(),
  getTwoFactorStatus: vi.fn(),
  setupTwoFactor: vi.fn(),
  enableTwoFactor: vi.fn(),
  disableTwoFactor: vi.fn(),
  logout: vi.fn(),
  getUserProfile: vi.fn(),
  register: vi.fn(),
  uploadAvatar: vi.fn(),
  deleteAvatar: vi.fn(),
  updateOwnProfile: vi.fn(),
  listSessions: vi.fn(),
  revokeSession: vi.fn(),
}))
const socket = vi.hoisted(() => ({ connect: vi.fn(), disconnect: vi.fn() }))
const search = vi.hoisted(() => ({ ensureLoaded: vi.fn(), reset: vi.fn() }))
const router = vi.hoisted(() => ({ push: vi.fn() }))

const refreshSession = vi.hoisted(() => vi.fn())
vi.mock('@/api/authService', () => ({ authApi }))
vi.mock('@/api/httpClient', () => ({ refreshSession }))
vi.mock('@/router', () => ({ default: router }))
vi.mock('./useSocket', () => ({ useSocket: () => socket }))
vi.mock('./searchStore', () => ({ useSearchStore: () => search }))
const avatars = vi.hoisted(() => ({ reset: vi.fn() }))
vi.mock('./entities/avatarStore', () => ({ useAvatarStore: () => avatars }))
// M25: the real settings store, on a mocked api/settings
const settingsApi = vi.hoisted(() => ({ getSettings: vi.fn(), updateSettings: vi.fn() }))
vi.mock('@/api/settings', () => ({ settingsApi }))

// T51, T123 (M12, #149): the refresh token lives in the httpOnly cookie, the
// access token and the user only in memory; logout ends only this session
describe('authStore sessions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    sessionStorage.clear()
    setActivePinia(createPinia())
  })

  // vitest.setup.js mocks the store for every other spec; this one tests the real one
  const loadStore = async () => (await vi.importActual('./authStore')).useAuthStore()
  const storageIsEmpty = () => {
    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
  }

  // #174 SR12 (L8): a browser that last ran a version before #149
  it('forgets the session an old version left in localStorage', async () => {
    for (const key of ['authToken', 'refreshToken', 'userId', 'userRole']) localStorage.setItem(key, 'old')

    await loadStore()

    storageIsEmpty()
  })

  it('keeps the session of a login in memory only', async () => {
    authApi.login.mockResolvedValue({
      data: { token: 'access', user_id: 3, role: 'Teacher' },
    })
    const store = await loadStore()

    await store.login({ identifier: 'alehrerin', password: 'pw' })

    expect(store.token).toBe('access')
    expect(store.userId).toBe(3)
    expect(store.userRole).toBe('teacher')
    storageIsEmpty()
  })

  it('ends the session through the cookie on logout and forgets the user', async () => {
    authApi.logout.mockResolvedValue({})
    const store = await loadStore()
    store.token = 'access'

    await store.logout()

    expect(authApi.logout).toHaveBeenCalledWith()
    expect(store.token).toBeNull()
    expect(store.userId).toBeNull()
    expect(store.userRole).toBeNull()
    storageIsEmpty()
  })

  // #149: after a page load the cookie brings the session back
  describe('restoreSession (a page load)', () => {
    it('takes the access token from the refresh cookie', async () => {
      refreshSession.mockResolvedValue('restored.access')
      const store = await loadStore()

      await store.restoreSession()

      expect(refreshSession).toHaveBeenCalledTimes(1)
      expect(store.token).toBe('restored.access')
      expect(store.isAuthenticated).toBe(true)
      storageIsEmpty()
    })

    it('stays signed out without a valid cookie', async () => {
      refreshSession.mockRejectedValue(Object.assign(new Error('401'), { sessionEnded: true }))
      const store = await loadStore()

      await expect(store.restoreSession()).resolves.toBeUndefined()

      expect(store.isAuthenticated).toBe(false)
    })

    // CK2 review: a network error, 429 or 500 is no ended session
    it('tries again on the next navigation after a refresh that failed for another reason', async () => {
      refreshSession
        .mockRejectedValueOnce(Object.assign(new Error('Network Error'), { sessionEnded: undefined }))
        .mockResolvedValueOnce('restored.access')
      const store = await loadStore()

      await store.restoreSession()
      expect(store.isAuthenticated).toBe(false)
      await store.restoreSession()

      expect(refreshSession).toHaveBeenCalledTimes(2)
      expect(store.token).toBe('restored.access')
    })

    it('does not ask again once the server refused the cookie', async () => {
      refreshSession.mockRejectedValue(Object.assign(new Error('401'), { sessionEnded: true }))
      const store = await loadStore()

      await store.restoreSession()
      await store.restoreSession()

      expect(refreshSession).toHaveBeenCalledTimes(1)
    })

    it('refreshes once per page load, also for parallel callers', async () => {
      refreshSession.mockResolvedValue('restored.access')
      const store = await loadStore()

      await Promise.all([store.restoreSession(), store.restoreSession()])
      await store.restoreSession()

      expect(refreshSession).toHaveBeenCalledTimes(1)
    })

    it('keeps the session a login started before the page load finished', async () => {
      const store = await loadStore()
      store.token = 'from.login'

      await store.restoreSession()

      expect(refreshSession).not.toHaveBeenCalled()
      expect(store.token).toBe('from.login')
    })
  })

  it('passes the password reset and the 2FA settings to the API', async () => {
    authApi.getTwoFactorStatus.mockResolvedValue({ data: { enabled: true } })
    authApi.setupTwoFactor.mockResolvedValue({ data: { secret: 'S' } })
    const store = await loadStore()

    await store.requestPasswordReset('felix@htl.at')
    await store.setNewPassword('neues-passwort')
    await expect(store.getTwoFactorStatus()).resolves.toEqual({ enabled: true })
    await expect(store.setupTwoFactor()).resolves.toEqual({ secret: 'S' })
    await store.enableTwoFactor('123456')
    await store.disableTwoFactor('654321')

    expect(authApi.forgotPassword).toHaveBeenCalledWith('felix@htl.at')
    expect(authApi.setNewPassword).toHaveBeenCalledWith('neues-passwort')
    expect(authApi.enableTwoFactor).toHaveBeenCalledWith('123456')
    expect(authApi.disableTwoFactor).toHaveBeenCalledWith('654321')
  })

  // #165: the profile's sessions tab goes through the store (decision Q19)
  it('lists the own sessions and signs one out', async () => {
    authApi.listSessions.mockResolvedValue({ data: [{ id: 'a', current: true }] })
    authApi.revokeSession.mockResolvedValue({})
    const store = await loadStore()

    await expect(store.listSessions()).resolves.toEqual([{ id: 'a', current: true }])
    await store.revokeSession('b')

    expect(authApi.revokeSession).toHaveBeenCalledWith('b')
  })

  // #149 CK3: the Google callback hands a 2FA challenge to the login page in
  // memory (the same page load), no longer through sessionStorage
  it('hands the Google 2FA challenge over once, in memory', async () => {
    const store = await loadStore()

    store.keepTwoFactorChallenge('google.challenge')

    expect(store.takeTwoFactorChallenge()).toBe('google.challenge')
    expect(store.takeTwoFactorChallenge()).toBeNull()
    storageIsEmpty()
  })

  // CK3 review: a challenge left over from a Google sign-in never reopens the
  // code step once a session started
  it('drops a left-over 2FA challenge when a session starts', async () => {
    authApi.login.mockResolvedValue({ data: { token: 'access', user_id: 3, role: 'Teacher' } })
    const store = await loadStore()
    store.keepTwoFactorChallenge('old.challenge')

    await store.login({ identifier: 'alehrerin', password: 'pw' })

    expect(store.takeTwoFactorChallenge()).toBeNull()
  })

  // #149: the password reset's token is held in memory, never stored
  it('keeps the reset token of a password reset in memory', async () => {
    const store = await loadStore()

    store.useResetToken('reset.jwt')

    expect(store.token).toBe('reset.jwt')
    storageIsEmpty()
  })

  // review M25: the next user in this browser doesn't get the theme
  it('drops the theme at logout', async () => {
    settingsApi.getSettings.mockResolvedValue({ data: { theme: 'dark' } })
    authApi.login.mockResolvedValue({ data: { token: 'access', user_id: 3, role: 'Teacher' } })
    const store = await loadStore()
    await store.login({ identifier: 'alehrerin', password: 'pw' })
    expect(document.documentElement.dataset.theme).toBe('dark')

    await store.logout()

    expect(document.documentElement.dataset.theme).toBe('light')
  })

  // #147 FE16 (decisions K13, K17): the own names, kept with the session's user
  it('saves the own profile and keeps the answer as the user', async () => {
    authApi.updateOwnProfile.mockResolvedValue({ data: { user_id: 3, firstname: 'Anna-Lena', lastname: 'Lehrerin', email: 'a@htl.at' } })
    const store = await loadStore()
    store.userDetails = { user_id: 3, firstname: 'Anna', lastname: 'Lehrerin', username: 'alehrerin', role: 'teacher' }

    await store.updateOwnProfile({ firstname: 'Anna-Lena' })

    expect(authApi.updateOwnProfile).toHaveBeenCalledWith({ firstname: 'Anna-Lena' })
    expect(store.userDetails).toMatchObject({ firstname: 'Anna-Lena', username: 'alehrerin', role: 'teacher', email: 'a@htl.at' })
  })

  // T47 (M27): the change ends the other sessions; this one gets a new access
  // token, and the server sets the new refresh cookie (#149)
  it('changes the password and keeps this session with the new access token', async () => {
    authApi.changePassword.mockResolvedValue({ data: { token: 'new.access' } })
    const store = await loadStore()

    await store.changePassword('altes-passwort', 'neues-passwort')

    expect(authApi.changePassword).toHaveBeenCalledWith({
      current_password: 'altes-passwort',
      new_password: 'neues-passwort',
    })
    expect(store.token).toBe('new.access')
    storageIsEmpty()
  })

  // T47, decision Q8c (M27): the profile picture for the header and the profile
  it('loads the profile picture once per session', async () => {
    authApi.getUserProfile.mockResolvedValue({ data: { profile_picture: '/users/3/avatar?v=1' } })
    const store = await loadStore()
    store.token = 'access'

    await store.loadProfilePicture()
    await store.loadProfilePicture()

    expect(store.profilePicture).toBe('/users/3/avatar?v=1')
    expect(authApi.getUserProfile).toHaveBeenCalledTimes(1)
  })

  it('keeps the initials when the picture fails and tries again next time', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    authApi.getUserProfile
      .mockRejectedValueOnce(new Error('offline'))
      .mockRejectedValueOnce('kaputt')
      .mockResolvedValueOnce({ data: {} })
    const store = await loadStore()
    store.token = 'access'

    await store.loadProfilePicture()
    expect(store.profilePicture).toBeNull()
    await store.loadProfilePicture()
    await store.loadProfilePicture()

    expect(authApi.getUserProfile).toHaveBeenCalledTimes(3)
    expect(store.profilePicture).toBeNull()
  })

  it('uploads and removes the profile picture', async () => {
    authApi.uploadAvatar.mockResolvedValue({ data: { profile_picture: '/users/3/avatar?v=2' } })
    authApi.deleteAvatar.mockResolvedValue({})
    const store = await loadStore()
    store.token = 'access'
    const file = new File(['png'], 'ich.png', { type: 'image/png' })

    await store.uploadAvatar(file)
    expect(authApi.uploadAvatar).toHaveBeenCalledWith(file)
    expect(store.profilePicture).toBe('/users/3/avatar?v=2')

    await store.deleteAvatar()
    expect(store.profilePicture).toBeNull()
  })

  it('forgets the profile picture on logout', async () => {
    authApi.getUserProfile.mockResolvedValue({ data: { profile_picture: '/users/3/avatar?v=1' } })
    authApi.logout.mockResolvedValue({})
    const store = await loadStore()
    store.token = 'access'
    await store.loadProfilePicture()

    await store.logout()

    expect(store.profilePicture).toBeNull()
    expect(avatars.reset).toHaveBeenCalled()
  })

  // review M27: the reload's profile request brings the picture along
  it('takes the profile picture from the profile a reload loads', async () => {
    authApi.getUserProfile.mockResolvedValue({
      data: { user_id: 3, role: 'student', profile_picture: '/users/3/avatar?v=1' },
    })
    const store = await loadStore()
    store.token = 'access'

    await store.loadUser()
    await store.loadProfilePicture()

    expect(store.profilePicture).toBe('/users/3/avatar?v=1')
    expect(authApi.getUserProfile).toHaveBeenCalledTimes(1)
  })

  // UC-01b (M32): with 2FA on, the password alone starts no session
  it('returns the 2FA challenge without starting a session', async () => {
    authApi.login.mockResolvedValue({ data: { two_factor_required: true, challenge_token: 'challenge' } })
    const store = await loadStore()

    await expect(store.login({ identifier: 'tzwei', password: 'pw' })).resolves.toEqual({
      twoFactorRequired: true,
      challengeToken: 'challenge',
    })
    expect(store.isAuthenticated).toBe(false)
    expect(socket.connect).not.toHaveBeenCalled()
  })

  it('completes the 2FA login with the code and keeps the session in memory', async () => {
    authApi.verifyTwoFactor.mockResolvedValue({
      data: { token: 'access', user_id: 9, role: 'Student' },
    })
    const store = await loadStore()

    await store.completeTwoFactorLogin('challenge', '123456')

    expect(authApi.verifyTwoFactor).toHaveBeenCalledWith({ challenge_token: 'challenge', code: '123456' })
    expect(store.token).toBe('access')
    expect(store.userRole).toBe('student')
    expect(socket.connect).toHaveBeenCalledWith('access')
    storageIsEmpty()
  })
})

// GOALS.md M29 (T115, 08_…:39-43: the auth store ≥ 90 %)
describe('authStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.unstubAllEnvs()
    localStorage.clear()
    setActivePinia(createPinia())
  })

  const loadStore = async () => (await vi.importActual('./authStore')).useAuthStore()

  it('signs in: role in lower case, socket connected, search loaded', async () => {
    authApi.login.mockResolvedValue({
      data: { token: 'access', user: { user_id: 3, role: 'Admin' } },
    })
    const store = await loadStore()

    await store.login({ identifier: 'a', password: 'pw' })

    expect(store.isAuthenticated).toBe(true)
    expect(store.userRole).toBe('admin')
    expect(store.isAdmin).toBe(true)
    expect(store.userId).toBe(3)
    expect(socket.connect).toHaveBeenCalledWith('access')
    expect(search.ensureLoaded).toHaveBeenCalled()
  })

  it('keeps a user without a role and survives a failing search load', async () => {
    authApi.login.mockResolvedValue({ data: { token: 'access', id: 5 } })
    search.ensureLoaded.mockRejectedValueOnce(new Error('offline'))
    const store = await loadStore()

    await store.login({ identifier: 'a', password: 'pw' })

    expect(store.userRole).toBeNull()
    expect(store.userId).toBe(5)
    expect(store.isAdmin).toBe(false)
  })

  it('passes a failed login on', async () => {
    authApi.login.mockRejectedValue(new Error('401'))
    const store = await loadStore()

    await expect(store.login({ identifier: 'a', password: 'x' })).rejects.toThrow('401')
    expect(store.isAuthenticated).toBe(false)
  })

  it('clears the session even when the logout request fails', async () => {
    authApi.logout.mockRejectedValue(new Error('offline'))
    const store = await loadStore()
    store.token = 'access'

    await store.logout()

    expect(store.isAuthenticated).toBe(false)
    expect(socket.disconnect).toHaveBeenCalled()
    expect(router.push).toHaveBeenCalledWith({ name: 'Login' })
    expect(search.reset).toHaveBeenCalled()
  })

  describe('loadUser (a reload with a token)', () => {
    it('loads the profile and connects the socket', async () => {
      authApi.getUserProfile.mockResolvedValue({ data: { user: { id: 7, role: 'Student' } } })
      const store = await loadStore()
      store.token = 'access'

      await store.loadUser()

      expect(store.userId).toBe(7)
      expect(store.userRole).toBe('student')
      expect(socket.connect).toHaveBeenCalledWith('access')
    })

    it('keeps a profile without a role', async () => {
      authApi.getUserProfile.mockResolvedValue({ data: { user_id: 8 } })
      const store = await loadStore()
      store.token = 'access'

      await store.loadUser()

      expect(store.userId).toBe(8)
      expect(store.userRole).toBeNull()
    })

    it('does nothing without a token', async () => {
      const store = await loadStore()

      await store.loadUser()

      expect(authApi.getUserProfile).not.toHaveBeenCalled()
    })

    it('signs out and passes the error on when the token is invalid', async () => {
      authApi.getUserProfile.mockRejectedValue(new Error('401'))
      const store = await loadStore()
      store.token = 'expired'

      await expect(store.loadUser()).rejects.toThrow('401')
      expect(store.isAuthenticated).toBe(false)
      expect(router.push).toHaveBeenCalledWith({ name: 'Login' })
    })
  })

  it('registers and passes a failed registration on', async () => {
    authApi.register.mockResolvedValueOnce({ data: { user_id: 9 } })
    const store = await loadStore()

    await expect(store.register({ username: 'neu' })).resolves.toEqual({ user_id: 9 })
    authApi.register.mockRejectedValueOnce(new Error('409'))
    await expect(store.register({ username: 'neu' })).rejects.toThrow('409')
  })

  describe('dev mode (VITE_DEV_MODE)', () => {
    beforeEach(() => {
      vi.stubEnv('VITE_DEV_MODE', 'true')
      vi.stubEnv('VITE_DEV_TOKEN', 'dev-token')
      vi.stubEnv('VITE_DEV_ROLE', 'admin')
      vi.stubEnv('VITE_DEV_USERNAME', 'devuser')
    })

    it('signs in with the dev token without the backend', async () => {
      const store = await loadStore()

      expect(store.isAuthenticated).toBe(true)
      expect(store.userDetails).toMatchObject({ username: 'devuser', role: 'admin' })
      await expect(store.login({ identifier: 'devuser', password: 'x' })).resolves.toMatchObject({
        token: 'dev-token',
      })
      expect(authApi.login).not.toHaveBeenCalled()
    })

    it('skips the profile, refresh and logout requests', async () => {
      const store = await loadStore()

      await store.restoreSession()
      await store.loadUser()
      await store.logout()

      expect(refreshSession).not.toHaveBeenCalled()
      expect(authApi.getUserProfile).not.toHaveBeenCalled()
      expect(authApi.logout).not.toHaveBeenCalled()
    })

    it('falls back to the default dev user name and role', async () => {
      vi.stubEnv('VITE_DEV_USERNAME', '')
      vi.stubEnv('VITE_DEV_ROLE', '')
      const store = await loadStore()

      expect(store.userDetails).toMatchObject({ username: 'devuser', role: 'admin' })
    })
  })
})
