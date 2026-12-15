import { mount } from '@vue/test-utils'
import AuthLayout from './AuthLayout.vue'

vi.mock('@/api/help', () => ({ fetchHelpPages: vi.fn(() => Promise.reject(new Error('offline'))) }))

// #147 FE6 (frames 9-2, 8-2): the frame of the login and account pages
describe('AuthLayout', () => {
  const mountIt = () => mount(AuthLayout, {
    props: { title: 'Anmelden', lead: 'Willkommen zurück bei EffSync' },
    slots: { default: '<form id="content" />', footer: '<p id="foot">unten</p>' },
  })

  it('shows the full logo above the heading and the lead', () => {
    const wrapper = mountIt()
    expect(wrapper.find('.auth-card img').attributes('alt')).toBe('EffSync')
    expect(wrapper.find('h1').text()).toBe('Anmelden')
    expect(wrapper.find('.auth-card__lead').text()).toBe('Willkommen zurück bei EffSync')
    expect(wrapper.find('#content').exists()).toBe(true)
    expect(wrapper.find('#foot').exists()).toBe(true)
  })

  it('offers language and theme top right, both only for this browser', () => {
    const wrapper = mountIt()
    expect(wrapper.findComponent({ name: 'LanguageSwitch' }).props('local')).toBe(true)
    expect(wrapper.findComponent({ name: 'ThemeToggle' }).props('local')).toBe(true)
  })

  // #147 FE6 review: the 404 page is reachable signed in, where choices are saved
  it('saves language and theme for a signed-in user', async () => {
    const { useAuthStore } = await import('@/stores/authStore')
    useAuthStore.mockReturnValueOnce({ isAuthenticated: true })
    const wrapper = mountIt()
    expect(wrapper.findComponent({ name: 'LanguageSwitch' }).props('local')).toBe(false)
    expect(wrapper.findComponent({ name: 'ThemeToggle' }).props('local')).toBe(false)
  })

  it('names the diploma thesis below the card', () => {
    expect(mountIt().find('.auth-legal').text()).toBe('EffSync · Diplomarbeit HTL BULME Graz')
  })

  // #50 (DOCS_GOALS.md H4): help before signing in, e.g. for a forgotten password
  it('offers the help top right, in a new tab', () => {
    const help = mountIt().find('.auth-page__top [data-test="help"]')
    expect(help.text()).toBe('Hilfe (öffnet in einem neuen Tab)')
    expect(help.attributes('target')).toBe('_blank')
  })
})
