import { mount, flushPromises } from '@vue/test-utils'
import AccountMenu from './AccountMenu.vue'
import { makeRouter, signInAs } from './shellTestUtils'
import { fetchHelpPages } from '@/api/help'

vi.mock('@/api/help', () => ({ fetchHelpPages: vi.fn() }))
vi.mock('@/api/settings', () => ({ settingsApi: { getSettings: vi.fn(), updateSettings: vi.fn(() => Promise.resolve({ data: {} })) } }))

// #50 (DOCS_GOALS.md H4): the account menu offers the help for this screen
describe('AccountMenu help', () => {
  const mountAt = async (path) => {
    signInAs('teacher')
    fetchHelpPages.mockResolvedValue([
      { lang: 'de', section: 'manual', url: '/help/manual/tasks', appRoutes: ['TaskList'] },
    ])
    const router = makeRouter(path)
    await router.isReady()
    const wrapper = mount(AccountMenu, { global: { plugins: [router] }, attachTo: document.body })
    await wrapper.find('.account__btn').trigger('click')
    await flushPromises()
    return wrapper
  }
  afterEach(() => { document.body.innerHTML = '' })

  it("links the manual's page for the open screen", async () => {
    const help = (await mountAt('/tasklist')).find('[data-test="help"]')
    expect(help.attributes('href')).toBe(`/help/manual/tasks`)
    expect(help.classes()).toContain('account__item')
  })

  it('closes the menu when the help opens', async () => {
    const wrapper = await mountAt('/tasklist')
    await wrapper.find('[data-test="help"]').trigger('click')
    expect(wrapper.find('.account__panel').exists()).toBe(false)
  })
})
