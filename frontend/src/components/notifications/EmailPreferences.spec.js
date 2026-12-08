import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const settings = vi.hoisted(() => ({ loadEmailPreferences: vi.fn(), saveEmailPreferences: vi.fn() }))
vi.mock('@/stores/settingsStore', () => ({ useSettingsStore: () => settings }))
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => ({ userDetails: { email: 'f@htl.at' } }) }))

import EmailPreferences from './EmailPreferences.vue'

const PREFS = { email_on_deadline: true, email_on_mention: true, email_on_comment: false, email_digest: false, digest_frequency: 'daily' }
const switchOf = (wrapper, label) => wrapper.findAll('.ui-toggle').find((t) => t.text().includes(label)).find('[role="switch"]')
const mountIt = async () => {
  const wrapper = mount(EmailPreferences)
  await flushPromises()
  return wrapper
}

// FA-44 (T46) and #147 FE16 (decision K16): only the mails the backend sends,
// each saved when it is switched
describe('EmailPreferences', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    settings.loadEmailPreferences.mockResolvedValue({ ...PREFS })
    settings.saveEmailPreferences.mockImplementation(async (changes) => ({ ...PREFS, ...changes }))
  })

  it('shows the deadline and the mention mails, not the ones never sent', async () => {
    const wrapper = await mountIt()
    expect(wrapper.text()).toContain('f@htl.at')
    expect(switchOf(wrapper, 'Fristen').attributes('aria-checked')).toBe('true')
    expect(switchOf(wrapper, 'Erwähnungen').attributes('aria-checked')).toBe('true')
    expect(wrapper.findAll('[role="switch"]')).toHaveLength(2)
    expect(wrapper.text()).not.toContain('Zusammenfassung')
  })

  it('saves a switch at once, only that one', async () => {
    const wrapper = await mountIt()
    await switchOf(wrapper, 'Erwähnungen').trigger('click')
    await flushPromises()

    expect(settings.saveEmailPreferences).toHaveBeenCalledWith({ email_on_mention: false })
    expect(switchOf(wrapper, 'Erwähnungen').attributes('aria-checked')).toBe('false')
    expect(wrapper.find('[role="status"]').text()).toBe('Gespeichert.')
  })

  it('goes back and says so when saving fails', async () => {
    settings.saveEmailPreferences.mockRejectedValue(new Error('offline'))
    const wrapper = await mountIt()
    await switchOf(wrapper, 'Fristen').trigger('click')
    await flushPromises()

    expect(switchOf(wrapper, 'Fristen').attributes('aria-checked')).toBe('true')
    expect(wrapper.find('[role="alert"]').text()).toContain('nicht gespeichert')
  })

  it('offers to load again when loading fails', async () => {
    settings.loadEmailPreferences.mockRejectedValueOnce(new Error('offline'))
    const wrapper = await mountIt()
    expect(wrapper.find('[role="alert"]').text()).toContain('nicht geladen')
    expect(wrapper.find('[role="switch"]').exists()).toBe(false)

    await wrapper.findAll('button').find((b) => b.text() === 'Erneut laden').trigger('click')
    await flushPromises()
    expect(wrapper.findAll('[role="switch"]')).toHaveLength(2)
  })
})
