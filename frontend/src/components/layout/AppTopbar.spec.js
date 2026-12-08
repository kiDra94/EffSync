import { mount, flushPromises } from '@vue/test-utils'
import AppTopbar from './AppTopbar.vue'
import { makeRouter, signInAs } from './shellTestUtils'
import { useSettingsStore } from '@/stores/settingsStore'
import { useNotificationStore } from '@/stores/notificationStore'
import { useSearchStore } from '@/stores/searchStore'

vi.mock('@/api/settings', () => ({ settingsApi: { getSettings: vi.fn(), updateSettings: vi.fn(() => Promise.resolve({ data: {} })) } }))

// FE5 (06_…:68: the toggle top right; T44, T45; T42, T43)
describe('AppTopbar', () => {
  const mountIt = async () => {
    signInAs('teacher')
    // the search loads its data on focus; not part of these tests
    vi.spyOn(useSearchStore(), 'ensureLoaded').mockResolvedValue()
    const router = makeRouter()
    await router.isReady()
    const wrapper = mount(AppTopbar, { global: { plugins: [router] }, attachTo: document.body })
    await flushPromises()
    return wrapper
  }
  afterEach(() => { document.body.innerHTML = '' })

  it('switches the theme with the toggle and names the next state', async () => {
    const wrapper = await mountIt()
    const settings = useSettingsStore()
    const spy = vi.spyOn(settings, 'toggleDark')
    const toggle = wrapper.find('[data-test="theme-toggle"]')
    expect(toggle.attributes('aria-label')).toBe('Dunkles Design')
    await toggle.trigger('click')
    expect(spy).toHaveBeenCalled()
    settings.theme = 'dark'
    await flushPromises()
    expect(wrapper.find('[data-test="theme-toggle"]').attributes('aria-label')).toBe('Helles Design')
  })

  it('shows the unread notifications on the bell', async () => {
    const notifications = useNotificationStore()
    notifications.notifications = [
      { notification_id: 1, type: 'task_assigned', is_read: false, text: 'a' },
      { notification_id: 2, type: 'chat_message', is_read: false, text: 'b' },
    ]
    const wrapper = await mountIt()
    expect(wrapper.find('.badge-count').text()).toBe('2')
    expect(wrapper.find('[data-test="bell"]').attributes('aria-label')).toBe('Benachrichtigungen, 2 ungelesen')
  })

  it('focuses the search with "/", but not while typing elsewhere', async () => {
    const wrapper = await mountIt()
    const search = wrapper.find('input[type="search"]')
    expect(search.attributes('placeholder')).toBe('Aufgaben, Projekte und Personen suchen')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '/' }))
    expect(document.activeElement).toBe(search.element)

    const other = document.createElement('input')
    document.body.appendChild(other)
    other.focus()
    other.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true }))
    expect(document.activeElement).toBe(other)
  })

  it('leaves "/" alone while a modal dialog is open (FE5 review)', async () => {
    const wrapper = await mountIt()
    const dialog = document.createElement('div')
    dialog.setAttribute('aria-modal', 'true')
    const button = document.createElement('button')
    dialog.appendChild(button)
    document.body.appendChild(dialog)
    button.focus()
    button.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true }))
    expect(document.activeElement).toBe(button)
    expect(wrapper.find('input[type="search"]').element).not.toBe(document.activeElement)
  })

  it('names its popups as expandable, not as menus (FE5 review)', async () => {
    const wrapper = await mountIt()
    for (const button of [wrapper.find('[data-test="bell"]'), wrapper.find('.account__btn')]) {
      expect(button.attributes('aria-haspopup')).toBeUndefined()
      expect(button.attributes('aria-expanded')).toBe('false')
    }
  })

  it('shows the logo and the product name', async () => {
    const wrapper = await mountIt()
    expect(wrapper.find('.brand img').exists()).toBe(true)
    expect(wrapper.find('.brand').text()).toContain('EffSync')
  })
})
