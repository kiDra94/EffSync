import { i18n, setLocale, intlLocale } from './i18n'
import { dueLabel, formatDue } from './utils/dueLabel'
import { remaining, formatRemaining } from './utils/remaining'

// FE4 (decisions L1-L3): German by default, English available
describe('i18n', () => {
  const { t } = i18n.global
  afterEach(() => setLocale('de'))

  it('starts in German and sets <html lang>', () => {
    setLocale('de')
    expect(i18n.global.locale.value).toBe('de')
    expect(document.documentElement.lang).toBe('de')
    expect(t('status.todo')).toBe('Offen')
  })

  it('switches to English and back, and ignores unknown languages', () => {
    setLocale('en')
    expect(t('status.todo')).toBe('Open')
    expect(document.documentElement.lang).toBe('en')
    expect(setLocale('fr')).toBe('de')
    expect(t('status.todo')).toBe('Offen')
  })

  it('falls back to German for a key English lacks', () => {
    i18n.global.mergeLocaleMessage('de', { only: { german: 'nur deutsch' } })
    setLocale('en')
    expect(t('only.german')).toBe('nur deutsch')
  })

  it('has singular and plural in both languages', () => {
    expect(t('due.inDays', 1)).toBe('in 1 Tag')
    expect(t('due.inDays', 3)).toBe('in 3 Tagen')
    setLocale('en')
    expect(t('due.inDays', 1)).toBe('in 1 day')
    expect(t('due.inDays', 3)).toBe('in 3 days')
  })

  it('maps the language to an Intl locale', () => {
    expect(intlLocale('de')).toBe('de-AT')
    expect(intlLocale('en')).toBe('en-GB')
  })

  it('formats deadlines and remaining time in both languages', () => {
    const now = new Date(2026, 10, 17, 14, 0)
    const due = new Date(2026, 10, 13, 12)
    expect(t(dueLabel(due, { now }).key, dueLabel(due, { now }).n)).toBe('Überfällig seit 4 Tagen')
    expect(formatDue(new Date(2026, 10, 18, 23, 59), 'de')).toBe('Mi, 18.11., 23:59')
    expect(formatRemaining(remaining(new Date(2026, 10, 18, 23, 29), now), t)).toBe('1 Tag, 9 Std.')
    setLocale('en')
    expect(t(dueLabel(due, { now }).key, dueLabel(due, { now }).n)).toBe('Overdue by 4 days')
    expect(formatDue(new Date(2026, 10, 18, 23, 59), 'en')).toBe('Wed 18 Nov, 23:59')
    expect(formatRemaining(remaining(new Date(2026, 10, 18, 23, 29), now), t)).toBe('1 day, 9 h')
    expect(formatDue(null, 'en')).toBe('No deadline')
  })
})
