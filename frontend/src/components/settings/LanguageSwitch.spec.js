import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import LanguageSwitch from './LanguageSwitch.vue'
import { useSettingsStore } from '@/stores/settingsStore'
import { setLocale } from '@/i18n'

vi.mock('@/api/settings', () => ({
  settingsApi: { getSettings: vi.fn(), updateSettings: vi.fn(() => Promise.resolve({ data: {} })) },
}))

// FE4 (decisions L1, L2): Deutsch or English
describe('LanguageSwitch', () => {
  afterEach(() => setLocale('de'))

  it('marks the current language', () => {
    const wrapper = mount(LanguageSwitch)
    const radios = wrapper.findAll('[role="radio"]')
    expect(radios.map((r) => r.text())).toEqual(['Deutsch', 'English'])
    expect(radios[0].attributes('aria-checked')).toBe('true')
    expect(wrapper.find('[role="radiogroup"]').attributes('aria-label')).toBe('Sprache')
  })

  it('switches the language through the store, and the texts follow', async () => {
    const wrapper = mount(LanguageSwitch)
    const store = useSettingsStore()
    const spy = vi.spyOn(store, 'setLanguage')

    await wrapper.findAll('[role="radio"]')[1].trigger('click')
    await nextTick()

    expect(spy).toHaveBeenCalledWith('en', { save: true })
    expect(wrapper.find('[role="radiogroup"]').attributes('aria-label')).toBe('Language')
  })

  it('saves nothing on the server before login (local)', async () => {
    const wrapper = mount(LanguageSwitch, { props: { local: true } })
    const spy = vi.spyOn(useSettingsStore(), 'setLanguage')
    await wrapper.findAll('[role="radio"]')[1].trigger('click')
    expect(spy).toHaveBeenCalledWith('en', { save: false })
  })
})
