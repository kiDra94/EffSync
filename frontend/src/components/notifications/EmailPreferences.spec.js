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
// each saved when it is switched; since #161 the comment mails and the digest
describe('EmailPreferences', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    settings.loadEmailPreferences.mockResolvedValue({ ...PREFS })
    settings.saveEmailPreferences.mockImplementation(async (changes) => ({ ...PREFS, ...changes }))
  })

  it('shows the deadline, mention and comment mails and the digest, without its frequency while it is off', async () => {
    const wrapper = await mountIt()
    expect(wrapper.text()).toContain('f@htl.at')
    expect(switchOf(wrapper, 'Fristen').attributes('aria-checked')).toBe('true')
    expect(switchOf(wrapper, 'Erwähnungen').attributes('aria-checked')).toBe('true')
    expect(switchOf(wrapper, 'Kommentare').attributes('aria-checked')).toBe('false')
    expect(switchOf(wrapper, 'Zusammenfassung').attributes('aria-checked')).toBe('false')
    expect(wrapper.findAll('[role="switch"]')).toHaveLength(4)
    expect(wrapper.find('[role="radiogroup"]').exists()).toBe(false)
    expect(wrapper.text()).toContain('an der du beteiligt bist')
  })

  // #161 (F13, P3, P6)
  it('shows the frequency while the digest is on and saves a change of it', async () => {
    settings.loadEmailPreferences.mockResolvedValue({ ...PREFS, email_digest: true })
    const wrapper = await mountIt()

    const group = wrapper.find('[role="radiogroup"]')
    expect(group.attributes('aria-label')).toBe('Wie oft')
    expect(group.findAll('[role="radio"]').map((r) => r.text())).toEqual(['Täglich', 'Wöchentlich (montags)'])
    expect(group.find('[aria-checked="true"]').text()).toBe('Täglich')

    await group.findAll('[role="radio"]')[1].trigger('click')
    await flushPromises()
    expect(settings.saveEmailPreferences).toHaveBeenCalledWith({ digest_frequency: 'weekly' })
    expect(wrapper.find('[role="radiogroup"] [aria-checked="true"]').text()).toBe('Wöchentlich (montags)')
  })

  it('says that comments go into the digest while it is on', async () => {
    settings.loadEmailPreferences.mockResolvedValue({ ...PREFS, email_on_comment: true, email_digest: true })
    const wrapper = await mountIt()
    expect(wrapper.text()).toContain('Kommen in der Zusammenfassung')
    expect(wrapper.text()).not.toContain('an der du beteiligt bist')
  })

  it('switches the digest on, which shows the frequency', async () => {
    const wrapper = await mountIt()
    await switchOf(wrapper, 'Zusammenfassung').trigger('click')
    await flushPromises()

    expect(settings.saveEmailPreferences).toHaveBeenCalledWith({ email_digest: true })
    expect(wrapper.find('[role="radiogroup"]').exists()).toBe(true)
  })

  it('shows an old monthly digest as weekly', async () => {
    settings.loadEmailPreferences.mockResolvedValue({ ...PREFS, email_digest: true, digest_frequency: 'monthly' })
    const wrapper = await mountIt()
    expect(wrapper.find('[role="radiogroup"] [aria-checked="true"]').text()).toBe('Wöchentlich (montags)')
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
    expect(wrapper.findAll('[role="switch"]')).toHaveLength(4)
  })
})
