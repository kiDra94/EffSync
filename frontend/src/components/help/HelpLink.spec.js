import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import HelpLink from './HelpLink.vue'
import { fetchHelpPages } from '@/api/help'
import { i18n } from '@/i18n'

vi.mock('@/api/help', () => ({ fetchHelpPages: vi.fn() }))

// #50 (DOCS_GOALS.md H4): "Hilfe" opens the manual's page for this screen
describe('HelpLink', () => {
  const pages = [
    { lang: 'de', section: 'start', url: '/help/', appRoutes: [] },
    { lang: 'de', section: 'manual', url: '/help/manual/chat', appRoutes: ['Chat'] },
    { lang: 'en', section: 'manual', url: '/help/en/manual/chat', appRoutes: ['Chat'] },
  ]

  const mountAt = async (name, props = {}) => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: ['Chat', 'Dashboard'].map((routeName) => ({ name: routeName, path: `/${routeName.toLowerCase()}`, component: { template: '<div />' } })),
    })
    router.push({ name })
    await router.isReady()
    const wrapper = mount(HelpLink, { props, global: { plugins: [router] } })
    await flushPromises()
    return wrapper
  }
  afterEach(() => { i18n.global.locale.value = 'de' })

  it('links the page for the current screen, in a new tab', async () => {
    fetchHelpPages.mockResolvedValue(pages)
    const link = (await mountAt('Chat')).find('a')
    expect(link.attributes('href')).toBe(`/help/manual/chat`)
    expect(link.attributes('target')).toBe('_blank')
    expect(link.attributes('rel')).toBe('noopener')
    expect(link.text()).toBe('Hilfe (öffnet in einem neuen Tab)')
  })

  it("follows the app's language", async () => {
    fetchHelpPages.mockResolvedValue(pages)
    i18n.global.locale.value = 'en'
    const link = (await mountAt('Chat')).find('a')
    expect(link.attributes('href')).toBe(`/help/en/manual/chat`)
    expect(link.text()).toBe('Help (opens in a new tab)')
  })

  it("links the start page when the help API doesn't answer", async () => {
    fetchHelpPages.mockRejectedValue(new Error('help API: 502'))
    expect((await mountAt('Chat')).find('a').attributes('href')).toBe(`/help/`)
  })

  it('links the start page for a screen without a page', async () => {
    fetchHelpPages.mockResolvedValue(pages)
    expect((await mountAt('Dashboard')).find('a').attributes('href')).toBe(`/help/`)
  })

  it('as an icon keeps its name for screen readers and as a tooltip', async () => {
    fetchHelpPages.mockResolvedValue(pages)
    const link = (await mountAt('Chat', { icon: true })).find('a')
    expect(link.classes()).toContain('help-link--icon')
    expect(link.attributes('title')).toBe('Hilfe')
    expect(link.find('.help-link__label').classes()).toContain('visually-hidden')
    expect(link.text()).toBe('Hilfe (öffnet in einem neuen Tab)')
  })

  it('shows its label without the icon variant', async () => {
    fetchHelpPages.mockResolvedValue(pages)
    const link = (await mountAt('Chat')).find('a')
    expect(link.attributes('title')).toBeUndefined()
    expect(link.find('.help-link__label').classes()).not.toContain('visually-hidden')
  })
})
