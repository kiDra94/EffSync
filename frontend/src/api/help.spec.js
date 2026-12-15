import { fetchHelpPages } from './help'

// #50 (DOCS_GOALS.md H3): the help API of the docs container
describe('fetchHelpPages', () => {
  const pages = [{ id: 'manual/chat', lang: 'de', url: '/help/manual/chat', appRoutes: ['Chat'] }]
  const answer = (body, status = 200) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) })
  afterEach(() => vi.unstubAllGlobals())

  it('asks /help/api/v1/pages.json on the app\'s origin and returns the pages', async () => {
    const fetchMock = vi.fn(() => answer({ version: 1, pages }))
    vi.stubGlobal('fetch', fetchMock)
    await expect(fetchHelpPages()).resolves.toEqual(pages)
    expect(fetchMock.mock.calls[0][0]).toBe('/help/api/v1/pages.json')
  })

  it('fails on an error status', async () => {
    vi.stubGlobal('fetch', vi.fn(() => answer({}, 502)))
    await expect(fetchHelpPages()).rejects.toThrow('help API: 502')
  })

  it('refuses a format it does not know', async () => {
    vi.stubGlobal('fetch', vi.fn(() => answer({ version: 2, pages })))
    await expect(fetchHelpPages()).rejects.toThrow('unknown format')
  })
})
