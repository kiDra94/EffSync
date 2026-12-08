import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { reactive } from 'vue'

const settings = reactive({ theme: 'light', setTheme: vi.fn(), language: 'de', setLanguage: vi.fn(), saveError: '', languageSaveError: '' })
vi.mock('@/stores/settingsStore', () => ({ useSettingsStore: () => settings }))

import GeneralSettings from './GeneralSettings.vue'

const group = (wrapper, name) => wrapper.findAll('[role="radiogroup"]').find((g) => g.attributes('aria-label') === name)

// T67, T68 (M25) and #147 FE16: the theme (Hell, Dunkel, System) goes to the
// user's settings on the server, not to localStorage
describe('GeneralSettings', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    settings.theme = 'light'
    settings.saveError = ''
    localStorage.clear()
  })

  it('shows the stored theme and saves a new one', async () => {
    settings.theme = 'system'
    const wrapper = mount(GeneralSettings)
    const radios = group(wrapper, 'Design').findAll('[role="radio"]')
    expect(radios.map((r) => r.text())).toEqual(['Hell', 'Dunkel', 'System'])
    expect(radios[2].attributes('aria-checked')).toBe('true')

    await radios[1].trigger('click')

    expect(settings.setTheme).toHaveBeenCalledWith('dark')
    expect(localStorage.getItem('darkMode')).toBeNull()
  })

  it('says when the theme could not be saved', () => {
    settings.saveError = 'settings.themeSaveError'
    const wrapper = mount(GeneralSettings)
    expect(wrapper.find('[role="alert"]').text()).toBe('Das Design konnte nicht gespeichert werden.')
  })

  // #147 FE4 (decision L2): the language next to the theme, saved on the server
  it('offers the language and saves a new one for the user', async () => {
    const wrapper = mount(GeneralSettings)
    const radios = group(wrapper, 'Sprache').findAll('[role="radio"]')
    expect(radios.map((r) => r.text())).toEqual(['Deutsch', 'English'])

    await radios[1].trigger('click')

    expect(settings.setLanguage).toHaveBeenCalledWith('en', { save: true })
  })
})
