import { roleLabel } from './roles'
import { i18n } from '@/i18n'

// #179 (finding 6, D7): role names from the database ("Teacher") show in the
// app's language; a role the app doesn't know keeps its own name
describe('roleLabel', () => {
  const t = i18n.global.t
  afterEach(() => { i18n.global.locale.value = 'de' })

  it.each([['Teacher', 'Lehrer'], ['student', 'Schüler'], ['Admin', 'Admin'], ['SUPERUSER', 'Superuser']])('names %s as %s', (name, label) => {
    expect(roleLabel(t, name)).toBe(label)
  })

  it('follows the language', () => {
    i18n.global.locale.value = 'en'
    expect(roleLabel(t, 'Student')).toBe('Student')
    expect(roleLabel(t, 'Teacher')).toBe('Teacher')
  })

  it("keeps a role's own name the app has no text for, and nothing for none", () => {
    expect(roleLabel(t, 'Hausmeister')).toBe('Hausmeister')
    expect(roleLabel(t, '')).toBe('')
    expect(roleLabel(t, undefined)).toBe('')
  })
})
