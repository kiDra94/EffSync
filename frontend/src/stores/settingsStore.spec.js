import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const settingsApi = vi.hoisted(() => ({
  getSettings: vi.fn(),
  updateSettings: vi.fn(),
}))
const emailPreferencesService = vi.hoisted(() => ({
  getPreferences: vi.fn(),
  updatePreferences: vi.fn(),
}))
vi.mock('@/api/settings', () => ({ settingsApi }))
vi.mock('@/api/emailPreferences', () => ({ emailPreferencesService }))

import { i18n, setLocale } from '@/i18n'
import { useSettingsStore } from './settingsStore'

// #149 (decision C5): the language before login lives in this readable cookie
const languageCookie = () => document.cookie.split('; ').find((c) => c.startsWith('effsync_lang='))?.split('=')[1] ?? null
const setLanguageCookie = (value) => { document.cookie = `effsync_lang=${value}; Path=/` }
const clearLanguageCookie = () => { document.cookie = 'effsync_lang=; Path=/; Max-Age=0' }

// T67, T68, decision Q8f (M25): the theme is stored per user on the server
describe('settingsStore', () => {
  let systemDark
  const listeners = []

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    delete document.documentElement.dataset.theme
    delete document.documentElement.dataset.bsTheme
    localStorage.clear()
    clearLanguageCookie()
    systemDark = false
    listeners.length = 0
    window.matchMedia = vi.fn(() => ({
      get matches() {
        return systemDark
      },
      addEventListener: (_event, listener) => listeners.push(listener),
      removeEventListener: vi.fn(),
    }))
    settingsApi.getSettings.mockResolvedValue({ data: { theme: 'dark' } })
    settingsApi.updateSettings.mockImplementation((changes) => Promise.resolve({ data: changes }))
  })

  it('restores the theme from the server and applies it', async () => {
    const store = useSettingsStore()

    await store.load()

    expect(store.theme).toBe('dark')
    expect(store.isDark).toBe(true)
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  // FE3 (T131, 06_…:68): the tokens switch through data-theme on <html>
  it('sets data-theme on <html> when loading and when switching', async () => {
    const store = useSettingsStore()

    await store.load()
    expect(document.documentElement.dataset.theme).toBe('dark')

    // Bootstrap switches its own parts (e.g. the select chevron) with data-bs-theme
    expect(document.documentElement.dataset.bsTheme).toBe('dark')

    await store.toggleDark()
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(document.documentElement.dataset.bsTheme).toBe('light')

    store.reset()
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('sets data-theme from the device with the system theme', async () => {
    settingsApi.getSettings.mockResolvedValue({ data: { theme: 'system' } })
    systemDark = true
    const store = useSettingsStore()

    await store.load()

    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('saves a new theme on the server, never in the browser', async () => {
    const store = useSettingsStore()

    await store.setTheme('light')

    expect(settingsApi.updateSettings).toHaveBeenCalledWith({ theme: 'light' })
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem('theme')).toBeNull()
    expect(localStorage.getItem('darkMode')).toBeNull()
  })

  // #147 FE6: before login there is no user to save the theme for
  it('lets the server theme win over a switch on the login page during the login', async () => {
    let answer
    settingsApi.getSettings.mockImplementationOnce(() => new Promise((resolve) => { answer = resolve }))
    const store = useSettingsStore()

    const loading = store.load()
    await store.toggleDark({ save: false })
    answer({ data: { theme: 'light' } })
    await loading

    expect(store.theme).toBe('light')
  })

  it('switches the theme without saving it when asked to (login pages)', async () => {
    const store = useSettingsStore()

    await store.toggleDark({ save: false })

    expect(store.theme).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(settingsApi.updateSettings).not.toHaveBeenCalled()
  })

  it('switches between light and dark', async () => {
    const store = useSettingsStore()
    await store.load()

    await store.toggleDark()

    expect(store.theme).toBe('light')
    expect(settingsApi.updateSettings).toHaveBeenLastCalledWith({ theme: 'light' })
  })

  it('follows the system with the system theme', async () => {
    systemDark = true
    const store = useSettingsStore()

    await store.setTheme('system')
    expect(document.documentElement.dataset.theme).toBe('dark')

    systemDark = false
    listeners.forEach((listener) => listener())
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  // review M25: a choice that wasn't saved doesn't pretend it was
  it('goes back to the previous theme and says so when saving fails', async () => {
    settingsApi.updateSettings.mockRejectedValue(new Error('offline'))
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const store = useSettingsStore()

    await store.setTheme('dark')

    expect(store.theme).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(store.saveError).toBe('settings.themeSaveError')
  })

  it('loads once, however often the layout asks', async () => {
    const store = useSettingsStore()

    await store.load()
    await store.ensureLoaded()
    await store.ensureLoaded()

    expect(settingsApi.getSettings).toHaveBeenCalledTimes(1)
  })

  it('keeps a theme picked while the settings were still loading', async () => {
    let answer
    settingsApi.getSettings.mockReturnValue(new Promise((resolve) => (answer = resolve)))
    const store = useSettingsStore()

    const loading = store.load()
    await store.setTheme('system')
    answer({ data: { theme: 'light' } })
    await loading

    expect(store.theme).toBe('system')
  })

  // #149: the theme from before M25 in this browser is no longer read
  it('takes the theme from the server only, never from the browser', async () => {
    settingsApi.getSettings.mockResolvedValue({ data: { theme: 'light' } })
    const store = useSettingsStore()

    await store.load()

    expect(store.theme).toBe('light')
    expect(settingsApi.updateSettings).not.toHaveBeenCalled()
    expect(localStorage.length).toBe(0)
  })

  it('forgets the theme at logout, so the next user starts light', async () => {
    const store = useSettingsStore()
    await store.load()

    store.reset()

    expect(store.theme).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')
    await store.ensureLoaded()
    expect(settingsApi.getSettings).toHaveBeenCalledTimes(2)
  })

  it('stays light when the settings can not be loaded', async () => {
    settingsApi.getSettings.mockRejectedValue(new Error('offline'))
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const store = useSettingsStore()

    await store.load()

    expect(store.theme).toBe('light')
  })

  // M25 (decision Q19): the e-mail preferences go through the store too
  it('reads and saves the e-mail preferences', async () => {
    emailPreferencesService.getPreferences.mockResolvedValue({ email_on_deadline: false })
    emailPreferencesService.updatePreferences.mockResolvedValue({ email_on_deadline: true })
    const store = useSettingsStore()

    await expect(store.loadEmailPreferences()).resolves.toEqual({ email_on_deadline: false })
    await expect(store.saveEmailPreferences({ email_on_deadline: true })).resolves.toEqual({
      email_on_deadline: true,
    })
    expect(emailPreferencesService.updatePreferences).toHaveBeenCalledWith({ email_on_deadline: true })
  })

  // #147 FE4 (decisions L1, L2): the language per user on the server, German by default
  describe('language', () => {
    afterEach(() => setLocale('de'))

    it('takes the language from the server after login', async () => {
      settingsApi.getSettings.mockResolvedValue({ data: { theme: 'light', language: 'en' } })
      const store = useSettingsStore()

      await store.load()

      expect(store.language).toBe('en')
      expect(i18n.global.locale.value).toBe('en')
      expect(document.documentElement.lang).toBe('en')
    })

    it('saves a new language on the server, apart from the theme', async () => {
      const store = useSettingsStore()

      await store.setLanguage('en')

      expect(settingsApi.updateSettings).toHaveBeenCalledWith({ language: 'en' })
      expect(i18n.global.locale.value).toBe('en')
    })

    it("lets the server's language win over this browser's", async () => {
      setLanguageCookie('en')
      settingsApi.getSettings.mockResolvedValue({ data: { theme: 'light', language: 'de' } })
      const store = useSettingsStore()

      store.initLanguage()
      expect(i18n.global.locale.value).toBe('en')
      await store.load()

      expect(i18n.global.locale.value).toBe('de')
      expect(languageCookie()).toBe('de')
    })

    it("uses this browser's last choice before login, and saves nothing on the server then", async () => {
      setLanguageCookie('en')
      const store = useSettingsStore()

      store.initLanguage()
      expect(store.language).toBe('en')

      await store.setLanguage('de', { save: false })
      expect(i18n.global.locale.value).toBe('de')
      expect(settingsApi.updateSettings).not.toHaveBeenCalled()
      expect(languageCookie()).toBe('de')
      expect(localStorage.length).toBe(0)
    })

    // #149 (decision C5): a readable cookie, not localStorage
    it('keeps the choice in the cookie effsync_lang', async () => {
      const store = useSettingsStore()
      store.initLanguage()

      await store.setLanguage('en', { save: false })

      expect(languageCookie()).toBe('en')
      expect(localStorage.length).toBe(0)
    })

    it('ignores a cookie with a language the app does not have', () => {
      setLanguageCookie('fr')
      const store = useSettingsStore()

      store.initLanguage()

      expect(store.language).toBe('de')
    })

    it('goes back to the saved language and says so in its own message when saving fails', async () => {
      settingsApi.updateSettings.mockRejectedValueOnce(new Error('offline'))
      const store = useSettingsStore()

      await store.setLanguage('en')

      expect(store.language).toBe('de')
      expect(i18n.global.locale.value).toBe('de')
      expect(store.languageSaveError).toBe('language.saveError')
      expect(store.saveError).toBe('')
    })

    it('keeps the language picked before the first login and stores it for the user', async () => {
      setLanguageCookie('en')
      settingsApi.getSettings.mockResolvedValue({ data: { theme: 'light', language: null } })
      const store = useSettingsStore()

      store.initLanguage()
      await store.load()

      expect(store.language).toBe('en')
      expect(settingsApi.updateSettings).toHaveBeenCalledWith({ language: 'en' })
    })

    it('stays German without a choice anywhere, and stores nothing', async () => {
      settingsApi.getSettings.mockResolvedValue({ data: { theme: 'light', language: null } })
      const store = useSettingsStore()

      store.initLanguage()
      await store.load()

      expect(store.language).toBe('de')
      expect(settingsApi.updateSettings).not.toHaveBeenCalled()
    })

    it('lets only the newest switch decide when saves overlap', async () => {
      let failFirst
      settingsApi.updateSettings
        .mockImplementationOnce(() => new Promise((_, reject) => { failFirst = reject }))
        .mockResolvedValueOnce({ data: {} })
      const store = useSettingsStore()

      const first = store.setLanguage('en')
      await store.setLanguage('de')
      failFirst(new Error('offline'))
      await first

      expect(store.language).toBe('de')
      expect(store.languageSaveError).toBe('')
    })

    it('keeps the language at logout, as this browser\'s last choice (decision L2)', async () => {
      const store = useSettingsStore()
      await store.setLanguage('en')

      store.reset()

      expect(store.language).toBe('en')
    })
  })

  // #147 FE16 (decision K15): the calendar's settings, on the server
  describe('calendar settings', () => {
    it('starts with the defaults and takes the stored ones', async () => {
      const store = useSettingsStore()
      expect(store.calendar).toEqual({
        calendar_hide_completed: false,
        calendar_only_mine: false,
        calendar_show_lessons: true,
        calendar_day_start: 7,
      })
      settingsApi.getSettings.mockResolvedValue({
        data: { theme: 'light', calendar_hide_completed: true, calendar_day_start: 9 },
      })
      await store.load()
      expect(store.calendar.calendar_hide_completed).toBe(true)
      expect(store.calendar.calendar_day_start).toBe(9)
      expect(store.calendar.calendar_show_lessons).toBe(true)
    })

    it('saves a change and goes back with a message when that fails', async () => {
      const store = useSettingsStore()
      await store.setCalendar({ calendar_only_mine: true })
      expect(settingsApi.updateSettings).toHaveBeenCalledWith({ calendar_only_mine: true })
      expect(store.calendar.calendar_only_mine).toBe(true)

      settingsApi.updateSettings.mockRejectedValueOnce(new Error('offline'))
      await store.setCalendar({ calendar_day_start: 10 })
      expect(store.calendar.calendar_day_start).toBe(7)
      expect(store.calendarSaveError).toBe('settings.calendar.saveError')
    })

    // FE16 review: a load still on its way doesn't undo a switch made meanwhile
    it('keeps a change made while the settings were loading', async () => {
      let answer
      settingsApi.getSettings.mockReturnValue(new Promise((resolve) => { answer = resolve }))
      const store = useSettingsStore()
      const loading = store.load()
      await store.setCalendar({ calendar_only_mine: true })
      answer({ data: { theme: 'light', calendar_only_mine: false, calendar_day_start: 9 } })
      await loading

      expect(store.calendar.calendar_only_mine).toBe(true)
      expect(store.calendar.calendar_day_start).toBe(9)
    })

    // FE16 review: a failed save takes back only its own change
    it('takes back only the change that failed', async () => {
      let fail
      settingsApi.updateSettings.mockReturnValueOnce(new Promise((_, reject) => { fail = reject }))
      const store = useSettingsStore()
      const first = store.setCalendar({ calendar_hide_completed: true })
      await store.setCalendar({ calendar_only_mine: true })
      fail(new Error('offline'))
      await first

      expect(store.calendar.calendar_hide_completed).toBe(false)
      expect(store.calendar.calendar_only_mine).toBe(true)
    })
  })

  // #147 FE17: the old body class is gone; the tokens switch by data-theme alone
  it('no longer sets the old dark-mode body class', async () => {
    const store = useSettingsStore()
    await store.setTheme('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(document.body.classList.contains('dark-mode')).toBe(false)
  })
})
