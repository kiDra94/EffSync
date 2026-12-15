import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import MockAdapter from 'axios-mock-adapter'
import { apiClient, setAuthStore, refreshSession, currentToken } from './httpClient'

// T51 (M12, #149): the access token lasts 15 minutes and lives in the auth
// store; on a 401 the client renews it once through the httpOnly refresh
// cookie, retries the request, and logs out otherwise
describe('httpClient refresh on 401', () => {
  let mock
  let authStore

  beforeEach(() => {
    mock = new MockAdapter(apiClient)
    authStore = { token: 'old.access', logout: vi.fn().mockResolvedValue(undefined) }
    setAuthStore(authStore)
    localStorage.clear()
    sessionStorage.clear()
  })

  afterEach(() => {
    mock.restore()
    setAuthStore(null)
    vi.unstubAllGlobals()
  })

  const authorizationOf = (config) => config.headers.Authorization

  // #149: the browser keeps the refresh token; nothing is stored by the client
  it('sends cookies with every request and the store\'s token as the bearer', async () => {
    mock.onGet('/tasks').replyOnce((config) => {
      expect(config.withCredentials).toBe(true)
      expect(authorizationOf(config)).toBe('Bearer old.access')
      return [200, []]
    })

    await apiClient.get('/tasks')
  })

  it('sends no bearer header without a token', async () => {
    authStore.token = null
    mock.onGet('/public').replyOnce((config) => {
      expect(authorizationOf(config)).toBeUndefined()
      return [200, 'ok']
    })

    await apiClient.get('/public')
  })

  it('refreshes through the cookie, keeps the new token in memory and retries the request', async () => {
    mock.onGet('/tasks').replyOnce(401)
    mock.onPost('/auth/refresh').replyOnce((config) => {
      // no body: the refresh token travels in the httpOnly cookie
      expect(config.data).toBeUndefined()
      return [201, { token: 'new.access' }]
    })
    mock.onGet('/tasks').replyOnce((config) => {
      expect(authorizationOf(config)).toBe('Bearer new.access')
      return [200, ['task']]
    })

    const response = await apiClient.get('/tasks')

    expect(response.data).toEqual(['task'])
    expect(authStore.token).toBe('new.access')
    expect(currentToken()).toBe('new.access')
    expect(authStore.logout).not.toHaveBeenCalled()
    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
  })

  it('refreshes only once for parallel 401s', async () => {
    mock.onGet('/a').replyOnce(401).onGet('/a').replyOnce(200, 'a')
    mock.onGet('/b').replyOnce(401).onGet('/b').replyOnce(200, 'b')
    mock.onPost('/auth/refresh').reply(201, { token: 'new.access' })

    const [a, b] = await Promise.all([apiClient.get('/a'), apiClient.get('/b')])

    expect([a.data, b.data]).toEqual(['a', 'b'])
    expect(mock.history.post.filter((r) => r.url === '/auth/refresh')).toHaveLength(1)
  })

  // decision C3: tabs share the cookie, so only one may rotate it at a time
  it('refreshes under the Web Lock shared by all tabs', async () => {
    const held = []
    const request = vi.fn(async (name, run) => {
      held.push(name)
      return run()
    })
    vi.stubGlobal('navigator', { ...navigator, locks: { request } })
    mock.onPost('/auth/refresh').replyOnce(201, { token: 'new.access' })

    await expect(refreshSession()).resolves.toBe('new.access')

    expect(held).toEqual(['effsync-refresh'])
  })

  it('waits for another tab that holds the lock, then refreshes with the cookie it left', async () => {
    let releaseOtherTab
    const otherTab = new Promise((resolve) => { releaseOtherTab = resolve })
    const request = vi.fn(async (_name, run) => {
      await otherTab
      return run()
    })
    vi.stubGlobal('navigator', { ...navigator, locks: { request } })
    mock.onPost('/auth/refresh').replyOnce(201, { token: 'after.other.tab' })

    const refreshing = refreshSession()
    await Promise.resolve()
    expect(mock.history.post).toHaveLength(0)

    releaseOtherTab()
    await expect(refreshing).resolves.toBe('after.other.tab')
    expect(mock.history.post).toHaveLength(1)
  })

  it('logs out when the refresh fails', async () => {
    mock.onGet('/tasks').replyOnce(401)
    mock.onPost('/auth/refresh').replyOnce(401)

    await expect(apiClient.get('/tasks')).rejects.toMatchObject({ response: { status: 401 } })

    expect(authStore.logout).toHaveBeenCalledTimes(1)
  })

  it('marks a refused refresh as the end of the session', async () => {
    mock.onPost('/auth/refresh').replyOnce(401)

    await expect(refreshSession()).rejects.toMatchObject({ sessionEnded: true })
  })

  it('tries the refresh only once: a 401 on the retried request logs out', async () => {
    mock.onGet('/tasks').reply(401)
    mock.onPost('/auth/refresh').reply(201, { token: 'new.access' })

    await expect(apiClient.get('/tasks')).rejects.toBeDefined()

    expect(mock.history.post).toHaveLength(1)
    expect(authStore.logout).toHaveBeenCalledTimes(1)
  })

  it('leaves a 401 from the login alone: wrong credentials are no expired session', async () => {
    mock.onPost('/auth/login').replyOnce(401)

    await expect(apiClient.post('/auth/login', {})).rejects.toBeDefined()

    expect(mock.history.post).toHaveLength(1)
    expect(authStore.logout).not.toHaveBeenCalled()
  })

  // review M32: a wrong 2FA code is no expired session
  it('leaves a 401 from the 2FA code check alone', async () => {
    mock.onPost('/auth/2fa/verify').replyOnce(401)

    await expect(apiClient.post('/auth/2fa/verify', {})).rejects.toMatchObject({ response: { status: 401 } })

    expect(mock.history.post).toHaveLength(1)
    expect(authStore.logout).not.toHaveBeenCalled()
  })

  // #147 FE6 review: the views tell a 429 apart and show their own (translated) text
  it('marks an answer 429 as rate limited', async () => {
    mock.onPost('/auth/login').replyOnce(429)
    await expect(apiClient.post('/auth/login', {})).rejects.toMatchObject({ rateLimited: true })
  })

  // #179 (finding 1): a view tells the account lock from the address limit
  it('keeps the answer of a 429, so a view can read its reason', async () => {
    mock.onPost('/auth/login').replyOnce(429, { error: 'ACCOUNT_LOCKED' })
    await expect(apiClient.post('/auth/login', {})).rejects.toMatchObject({
      rateLimited: true,
      response: { status: 429, data: { error: 'ACCOUNT_LOCKED' } },
    })
  })

  it('keeps the session when the refresh fails without a 401 (network, 429, 500)', async () => {
    mock.onGet('/tasks').replyOnce(401)
    mock.onPost('/auth/refresh').networkErrorOnce()

    await expect(apiClient.get('/tasks')).rejects.toMatchObject({ response: { status: 401 } })

    mock.onGet('/a').replyOnce(401)
    mock.onPost('/auth/refresh').replyOnce(429)
    await expect(apiClient.get('/a')).rejects.toBeDefined()

    expect(authStore.logout).not.toHaveBeenCalled()
    expect(authStore.token).toBe('old.access')
  })

  it('retries without a new refresh when the token was renewed after the request went out', async () => {
    mock.onGet('/tasks').replyOnce(() => {
      authStore.token = 'renewed.access'
      return [401]
    })
    mock.onGet('/tasks').replyOnce((config) => {
      expect(authorizationOf(config)).toBe('Bearer renewed.access')
      return [200, 'ok']
    })

    await expect(apiClient.get('/tasks')).resolves.toMatchObject({ data: 'ok' })
    expect(mock.history.post).toHaveLength(0)
  })

  it('never refreshes for set-new-password: its token is the reset token, not a session', async () => {
    mock.onPost('/auth/set-new-password').replyOnce(401)

    await expect(apiClient.post('/auth/set-new-password', {})).rejects.toBeDefined()

    expect(mock.history.post).toHaveLength(1)
  })

  it('exposes the refresh for the WebSocket reconnect and the page load', async () => {
    mock.onPost('/auth/refresh').replyOnce(201, { token: 'new.access' })

    await expect(refreshSession()).resolves.toBe('new.access')
  })

  it('has no token before a store is registered', () => {
    setAuthStore(null)
    expect(currentToken()).toBeNull()
  })
})

// GOALS.md M29 (T115: the HTTP utility functions ≥ 90 %)
describe('httpClient request interceptor', () => {
  it('passes a failed request setup on', async () => {
    const [{ rejected }] = apiClient.interceptors.request.handlers.filter(Boolean)
    const error = new Error('setup failed')

    await expect(rejected(error)).rejects.toBe(error)
  })
})
