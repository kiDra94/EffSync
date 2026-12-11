import { describe, it, expect, vi, beforeEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// #170 (PWA_GOALS.md PW2, D2): the service worker keeps only the offline page.
// It answers a page load that fails for lack of a connection and leaves every
// other request, the API and the sockets above all, to the browser.
const source = readFileSync(resolve(import.meta.dirname, '../../public/sw.js'), 'utf8')

function load() {
  const listeners = {}
  const stored = new Map()
  const cache = { addAll: vi.fn(async (urls) => urls.forEach((url) => stored.set(url, `cached ${url}`))) }
  const caches = {
    open: vi.fn(async () => cache),
    keys: vi.fn(async () => ['effsync-offline-v0', 'other-app']),
    delete: vi.fn(async () => true),
    match: vi.fn(async (url) => stored.get(url)),
  }
  const fetch = vi.fn()
  const self = {
    addEventListener: (type, listener) => { listeners[type] = listener },
    skipWaiting: vi.fn(),
    clients: { claim: vi.fn() },
  }
  new Function('self', 'caches', 'fetch', source)(self, caches, fetch)
  // an event whose waitUntil / respondWith promise the test can await
  const fire = async (type, extra = {}) => {
    let waited
    let answered
    listeners[type]({ waitUntil: (p) => { waited = p }, respondWith: (p) => { answered = p }, ...extra })
    await waited
    return answered
  }
  return { fire, caches, cache, fetch, self }
}

const navigation = (path) => ({ request: { mode: 'navigate', url: `https://effsync.example${path}` } })

describe('service worker', () => {
  let sw
  beforeEach(async () => {
    sw = load()
    await sw.fire('install')
  })

  it('stores only the offline page when it is installed, and takes over at once', () => {
    expect(sw.cache.addAll).toHaveBeenCalledWith(['/offline.html'])
    expect(sw.self.skipWaiting).toHaveBeenCalled()
  })

  it('deletes its own older caches on activation, not those of others', async () => {
    await sw.fire('activate')
    expect(sw.caches.delete).toHaveBeenCalledWith('effsync-offline-v0')
    expect(sw.caches.delete).not.toHaveBeenCalledWith('other-app')
    expect(sw.self.clients.claim).toHaveBeenCalled()
  })

  it('loads a page from the network while there is a connection', async () => {
    sw.fetch.mockResolvedValue('the page')
    const event = navigation('/tasks')
    expect(await sw.fire('fetch', event)).toBe('the page')
    expect(sw.fetch).toHaveBeenCalledWith(event.request)
  })

  it('shows the offline page when a page load fails', async () => {
    sw.fetch.mockRejectedValue(new TypeError('Failed to fetch'))
    expect(await sw.fire('fetch', navigation('/tasks'))).toBe('cached /offline.html')
  })

  // review PW2: the browser may have cleared the cache while the worker stays
  it('still says it is offline when the stored page is gone', async () => {
    sw.fetch.mockRejectedValue(new TypeError('Failed to fetch'))
    sw.caches.match.mockResolvedValue(undefined)

    const answer = await sw.fire('fetch', navigation('/tasks'))

    expect(answer).toBeInstanceOf(Response)
    expect(answer.status).toBe(503)
    expect(answer.headers.get('Content-Type')).toContain('text/html')
    expect(await answer.text()).toContain('Keine Verbindung')
  })

  it('leaves requests that are no page load alone', async () => {
    expect(await sw.fire('fetch', { request: { mode: 'cors', url: 'https://effsync.example/api/tasks' } })).toBeUndefined()
    expect(await sw.fire('fetch', { request: { mode: 'no-cors', url: 'https://effsync.example/assets/app.js' } })).toBeUndefined()
    expect(sw.fetch).not.toHaveBeenCalled()
  })

  it('leaves page loads of the API and the sockets alone (the Google sign-in, downloads)', async () => {
    expect(await sw.fire('fetch', navigation('/api/auth/google'))).toBeUndefined()
    expect(await sw.fire('fetch', navigation('/socket.io/'))).toBeUndefined()
    expect(sw.fetch).not.toHaveBeenCalled()
  })
})

describe('offline page', () => {
  const html = readFileSync(resolve(import.meta.dirname, '../../public/offline.html'), 'utf8')

  it('says it in German and English and offers to try again without a script', () => {
    expect(html).toContain('Keine Verbindung')
    expect(html).toContain('No connection')
    expect(html).toContain('<a href="">')
    expect(html).not.toContain('<script')
  })
})
