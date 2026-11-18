import { mount } from '@vue/test-utils'
import ThemeToggle from './ThemeToggle.vue'
import { useSettingsStore } from '@/stores/settingsStore'

vi.mock('@/api/settings', () => ({ settingsApi: { getSettings: vi.fn(), updateSettings: vi.fn(() => Promise.resolve({ data: {} })) } }))

// #147 FE5/FE6: the theme toggle top right (06_…:68), in the shell and on the login pages
describe('ThemeToggle', () => {
  it('names the theme it switches to', async () => {
    const wrapper = mount(ThemeToggle)
    const settings = useSettingsStore()
    expect(wrapper.find('button').attributes('aria-label')).toBe('Dunkles Design')
    settings.theme = 'dark'
    await wrapper.vm.$nextTick()
    expect(wrapper.find('button').attributes('aria-label')).toBe('Helles Design')
  })

  it('saves the theme for a signed-in user', async () => {
    const wrapper = mount(ThemeToggle)
    const spy = vi.spyOn(useSettingsStore(), 'toggleDark')
    await wrapper.find('button').trigger('click')
    expect(spy).toHaveBeenCalledWith({ save: true })
  })

  it('only switches the page before login (local)', async () => {
    const wrapper = mount(ThemeToggle, { props: { local: true } })
    const spy = vi.spyOn(useSettingsStore(), 'toggleDark')
    await wrapper.find('button').trigger('click')
    expect(spy).toHaveBeenCalledWith({ save: false })
  })
})
