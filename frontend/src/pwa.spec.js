import { describe, it, expect, vi } from 'vitest'
import { registerServiceWorker } from './pwa'

// #170 (PWA_GOALS.md PW2, D3): the production build registers the service
// worker once the page has loaded; the dev server never does
function fakes({ register = vi.fn().mockResolvedValue({}), readyState = 'interactive' } = {}) {
  const listeners = {}
  const win = { document: { readyState }, addEventListener: vi.fn((type, listener) => { listeners[type] = listener }) }
  const nav = { serviceWorker: { register } }
  return { win, nav, register, loaded: () => listeners.load?.() }
}

describe('registerServiceWorker', () => {
  it('registers /sw.js for the whole app after the page has loaded, in production', async () => {
    const { win, nav, register, loaded } = fakes()

    expect(registerServiceWorker({ production: true, nav, win })).toBe(true)
    expect(register).not.toHaveBeenCalled()
    await loaded()

    expect(register).toHaveBeenCalledWith('/sw.js', { scope: '/', updateViaCache: 'none' })
  })

  // PW3: in Cypress the page had loaded before the app ran, and the load
  // listener never fired
  it('registers at once when the page has loaded already', () => {
    const { win, nav, register } = fakes({ readyState: 'complete' })

    registerServiceWorker({ production: true, nav, win })

    expect(register).toHaveBeenCalledWith('/sw.js', { scope: '/', updateViaCache: 'none' })
    expect(win.addEventListener).not.toHaveBeenCalled()
  })

  it('does nothing on the dev server', () => {
    const { win, nav } = fakes()
    expect(registerServiceWorker({ production: false, nav, win })).toBe(false)
    expect(win.addEventListener).not.toHaveBeenCalled()
  })

  it('does nothing in a browser without service workers', () => {
    const { win } = fakes()
    expect(registerServiceWorker({ production: true, nav: {}, win })).toBe(false)
  })

  it('logs a failed registration; the app runs on', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { win, nav, loaded } = fakes({ register: vi.fn().mockRejectedValue(new Error('blocked')) })

    registerServiceWorker({ production: true, nav, win })
    await loaded()

    expect(error).toHaveBeenCalled()
    error.mockRestore()
  })
})
