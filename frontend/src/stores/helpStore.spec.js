import { useHelpStore } from './helpStore'
import { fetchHelpPages } from '@/api/help'

vi.mock('@/api/help', () => ({ fetchHelpPages: vi.fn() }))

// #50 (DOCS_GOALS.md H4): the manuals' pages, once per page load
describe('helpStore', () => {
  const pages = [{ lang: 'de', section: 'manual', url: '/help/manual/chat', appRoutes: ['Chat'] }]

  it('asks the help API once, also when asked twice at the same time', async () => {
    fetchHelpPages.mockResolvedValue(pages)
    const help = useHelpStore()
    await Promise.all([help.load(), help.load()])
    await help.load()
    expect(fetchHelpPages).toHaveBeenCalledTimes(1)
    expect(help.urlFor('Chat', 'de')).toBe('/help/manual/chat')
  })

  it('opens the start page after a failure and asks again next time', async () => {
    fetchHelpPages.mockRejectedValueOnce(new Error('help API: 502')).mockResolvedValueOnce(pages)
    const help = useHelpStore()
    await help.load()
    expect(help.urlFor('Chat', 'de')).toBe('/help/')
    await help.load()
    expect(fetchHelpPages).toHaveBeenCalledTimes(2)
    expect(help.urlFor('Chat', 'de')).toBe('/help/manual/chat')
  })
})
