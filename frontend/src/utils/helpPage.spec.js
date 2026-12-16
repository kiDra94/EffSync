import { helpPageUrl, helpStartUrl } from './helpPage'

// #50 (DOCS_GOALS.md H4): which page of the manual belongs to a screen
describe('helpPageUrl', () => {
  const pages = [
    { lang: 'de', section: 'start', url: '/help/', appRoutes: [] },
    { lang: 'en', section: 'start', url: '/help/en/', appRoutes: [] },
    { lang: 'de', section: 'manual', url: '/help/manual/workflows-teacher', appRoutes: ['TaskList', 'TaskDetail', 'Grades', 'ClassList'] },
    { lang: 'de', section: 'manual', url: '/help/manual/tasks', appRoutes: ['TaskList', 'TaskDetail'] },
    { lang: 'en', section: 'manual', url: '/help/en/manual/tasks', appRoutes: ['TaskList', 'TaskDetail'] },
    { lang: 'de', section: 'manual', url: '/help/manual/chat', appRoutes: ['Chat'] },
  ]

  it("opens the page that names the route, in the app's language", () => {
    expect(helpPageUrl(pages, { routeName: 'Chat', lang: 'de' })).toBe(`/help/manual/chat`)
    expect(helpPageUrl(pages, { routeName: 'TaskList', lang: 'en' })).toBe(`/help/en/manual/tasks`)
  })

  it('takes the most specific page when several name the route', () => {
    expect(helpPageUrl(pages, { routeName: 'TaskDetail', lang: 'de' })).toBe(`/help/manual/tasks`)
  })

  it('opens the start page of the language for a route without a page', () => {
    expect(helpPageUrl(pages, { routeName: 'Chat', lang: 'en' })).toBe(`/help/en/`)
    expect(helpPageUrl(pages, { routeName: 'Nowhere', lang: 'de' })).toBe(`/help/`)
    expect(helpPageUrl(pages, { routeName: undefined, lang: 'de' })).toBe(`/help/`)
  })

  it('opens the start page when the help API gave nothing', () => {
    expect(helpPageUrl(null, { routeName: 'Chat', lang: 'de' })).toBe(`/help/`)
    expect(helpPageUrl(null, { routeName: 'Chat', lang: 'en' })).toBe(`/help/en/`)
  })

  it('treats any other language as German, the default', () => {
    expect(helpPageUrl(pages, { routeName: 'Chat', lang: 'fr' })).toBe(`/help/manual/chat`)
    expect(helpStartUrl('fr')).toBe(`/help/`)
  })

  it('puts the paths on the manuals\' host when VITE_HELP_URL names one', async () => {
    vi.stubEnv('VITE_HELP_URL', 'https://hilfe.schule.at/help')
    vi.resetModules()
    const other = await import('./helpPage')
    expect(other.helpPageUrl(pages, { routeName: 'Chat', lang: 'de' })).toBe('https://hilfe.schule.at/help/manual/chat')
    expect(other.helpStartUrl('en')).toBe('https://hilfe.schule.at/help/en/')
    vi.unstubAllEnvs()
  })
})
