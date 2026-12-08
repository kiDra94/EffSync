import { Settings } from '@lucide/vue'
import { navigation, PHONE_TABS } from './navigation'

// FE5 (W2, W3, T76): the navigation per role, one source for sidebar, bottom
// bar and the "Mehr" sheet
describe('navigation', () => {
  const ids = (role) => navigation(role).map((g) => [g.key, g.items.map((i) => i.id)])

  it('gives students their areas and grades, no administration', () => {
    expect(ids('student')).toEqual([
      ['main', ['dashboard', 'tasks', 'calendar', 'chat', 'documents', 'notes', 'templates']],
      ['school', ['schedules', 'grades']],
    ])
  })

  it('gives teachers their classes', () => {
    expect(ids('teacher')).toEqual([
      ['main', ['dashboard', 'tasks', 'calendar', 'chat', 'documents', 'notes', 'templates']],
      ['school', ['classes', 'schedules']],
    ])
  })

  it('gives admins and the superuser the administration with the gear (T76)', () => {
    for (const role of ['admin', 'superuser']) {
      const groups = navigation(role)
      expect(groups.map((g) => g.key)).toEqual(['main', 'school', 'admin'])
      const admin = groups.find((g) => g.key === 'admin')
      expect(admin.items.map((i) => i.id)).toEqual(['users', 'audit', 'subjects', 'rooms', 'departments'])
      expect(admin.items[0].icon).toBe(Settings)
    }
  })

  it('points every item at a route by name and a message key', () => {
    for (const group of navigation('superuser')) {
      expect(group.labelKey).toMatch(/^nav\./)
      for (const item of group.items) {
        expect(item.to.name).toBeTruthy()
        expect(item.labelKey).toMatch(/^nav\./)
      }
    }
  })

  it('puts four main areas into the phone tabs', () => {
    expect(PHONE_TABS).toEqual(['dashboard', 'tasks', 'calendar', 'chat'])
  })
})
