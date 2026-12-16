import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const api = vi.hoisted(() => ({ listSessions: vi.fn(), revokeSession: vi.fn() }))
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => api }))

import SessionsList from './SessionsList.vue'

const NOW = new Date('2026-12-11T10:00:00Z')
const THIS = { id: 'a', device: 'Firefox · Linux', created_at: '2026-12-10T08:00:00Z', last_used_at: '2026-12-11T09:55:00Z', current: true }
const PHONE = { id: 'b', device: 'Safari · iOS', created_at: '2026-12-09T07:30:00Z', last_used_at: '2026-12-11T07:00:00Z', current: false }
const OLD = { id: 'c', device: null, created_at: '2026-12-05T12:00:00Z', last_used_at: '2026-12-11T09:58:00Z', current: false }

const mountIt = async () => {
  const wrapper = mount(SessionsList, { attachTo: document.body })
  await flushPromises()
  return wrapper
}
const rows = (wrapper) => wrapper.findAll('.sessions__item')
const dialog = () => document.body.querySelector('[role="dialog"]')
const dialogButton = (text) => [...(dialog()?.querySelectorAll('button') ?? [])].find((b) => b.textContent.includes(text))

// #165 (SESSIONS_GOALS.md SE2, D4): the own sessions with their device; the
// current one is "Dieses Gerät" without a button, every other one can be
// signed out after a confirmation
describe('SessionsList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(NOW)
    api.listSessions.mockResolvedValue([PHONE, OLD, THIS])
    api.revokeSession.mockResolvedValue({})
  })
  afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  it('lists this device first, then the others by their last use', async () => {
    const wrapper = await mountIt()

    const items = rows(wrapper)
    expect(items.map((item) => item.find('.sessions__device').text())).toEqual(['Firefox · Linux', 'Unbekanntes Gerät', 'Safari · iOS'])
    expect(items[0].text()).toContain('Dieses Gerät')
    expect(items[0].find('button').exists()).toBe(false)
    expect(items[1].text()).not.toContain('Dieses Gerät')
    expect(items[2].text()).toContain('vor 3 Stunden')
    wrapper.unmount()
  })

  it('names when a session started and labels the buttons with the device', async () => {
    const wrapper = await mountIt()

    const phone = rows(wrapper)[2]
    expect(phone.text()).toContain('09.12.2026')
    expect(phone.find('button').attributes('aria-label')).toBe('Safari · iOS abmelden')
    wrapper.unmount()
  })

  it('signs another session out after the confirmation and drops it from the list', async () => {
    const wrapper = await mountIt()

    await rows(wrapper)[2].find('button').trigger('click')
    await flushPromises()
    expect(dialog().textContent).toContain('Safari · iOS')
    expect(api.revokeSession).not.toHaveBeenCalled()

    dialogButton('Abmelden').click()
    await flushPromises()

    expect(api.revokeSession).toHaveBeenCalledWith('b')
    expect(rows(wrapper)).toHaveLength(2)
    expect(dialog()).toBeNull()
    expect(wrapper.find('[role="status"]').text()).toBe('Safari · iOS wurde abgemeldet.')
    wrapper.unmount()
  })

  it('keeps the session when the confirmation is cancelled', async () => {
    const wrapper = await mountIt()

    await rows(wrapper)[2].find('button').trigger('click')
    await flushPromises()
    dialogButton('Abbrechen').click()
    await flushPromises()

    expect(api.revokeSession).not.toHaveBeenCalled()
    expect(rows(wrapper)).toHaveLength(3)
    wrapper.unmount()
  })

  it('shows a failed sign-out in the dialog and keeps the session', async () => {
    api.revokeSession.mockRejectedValue({ response: { status: 500 } })
    const wrapper = await mountIt()

    await rows(wrapper)[2].find('button').trigger('click')
    await flushPromises()
    dialogButton('Abmelden').click()
    await flushPromises()

    expect(dialog().querySelector('[role="alert"]').textContent).toContain('nicht abgemeldet')
    expect(rows(wrapper)).toHaveLength(3)
    wrapper.unmount()
  })

  // review SE3: a 404 claims no sign-out; the list shows the server's state
  it('reloads the list when the session is already gone (404), without claiming a sign-out', async () => {
    api.revokeSession.mockRejectedValue({ response: { status: 404 } })
    const wrapper = await mountIt()
    api.listSessions.mockResolvedValue([THIS, OLD])

    await rows(wrapper)[2].find('button').trigger('click')
    await flushPromises()
    dialogButton('Abmelden').click()
    await flushPromises()

    expect(api.listSessions).toHaveBeenCalledTimes(2)
    expect(rows(wrapper)).toHaveLength(2)
    expect(dialog()).toBeNull()
    expect(wrapper.find('[role="status"]').text()).toBe('Diese Sitzung war schon beendet. Die Liste ist neu geladen.')
    expect(wrapper.text()).not.toContain('wurde abgemeldet')
    wrapper.unmount()
  })

  it('offers a retry when the list fails to load', async () => {
    api.listSessions.mockRejectedValueOnce(new Error('offline'))
    const wrapper = await mountIt()

    expect(wrapper.find('[role="alert"]').text()).toContain('nicht geladen')
    await wrapper.find('[role="alert"] button').trigger('click')
    await flushPromises()

    expect(api.listSessions).toHaveBeenCalledTimes(2)
    expect(rows(wrapper)).toHaveLength(3)
    wrapper.unmount()
  })

  it('says so when there is no active session', async () => {
    api.listSessions.mockResolvedValue([])
    const wrapper = await mountIt()

    expect(wrapper.text()).toContain('Keine aktiven Sitzungen')
    wrapper.unmount()
  })
})
