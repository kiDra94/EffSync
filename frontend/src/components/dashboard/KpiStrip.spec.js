import { mount } from '@vue/test-utils'
import KpiStrip from './KpiStrip.vue'
import { makeRouter } from './dashboardTestUtils'

// T83 (06_…:70): the four KPIs per role (decision K1), each linking to its area
describe('KpiStrip', () => {
  const counts = { openTasks: 12, classes: 4, departments: 3, ownDocuments: 27, notes: 9, dueToday: 2, grades: 5 }
  const tiles = async (role) => {
    const wrapper = mount(KpiStrip, { props: { role, counts }, global: { plugins: [await makeRouter()] } })
    return wrapper.findAll('a.kpi').map((a) => [a.find('.kpi__value').text(), a.find('.kpi__label').text(), a.attributes('href')])
  }

  it('shows a teacher open tasks, classes, shared documents and notes', async () => {
    expect(await tiles('teacher')).toEqual([
      ['12', 'Offene Aufgaben', '/tasklist'],
      ['4', 'Klassen', '/classlist'],
      ['27', 'Geteilte Dokumente', '/documentlist'],
      ['9', 'Notizen', '/notelists'],
    ])
  })

  it('shows admins the departments instead of the classes', async () => {
    for (const role of ['admin', 'superuser']) {
      expect((await tiles(role))[1]).toEqual(['3', 'Abteilungen', '/departmentlist'])
    }
  })

  it('shows a student what is due today and the grades instead (K1)', async () => {
    expect(await tiles('student')).toEqual([
      ['12', 'Offene Aufgaben', '/tasklist'],
      ['2', 'Heute fällig', '/tasklist'],
      ['5', 'Noten', '/grades'],
      ['9', 'Notizen', '/notelists'],
    ])
  })

  it('shows a dash while a count is unknown', async () => {
    const wrapper = mount(KpiStrip, { props: { role: 'teacher', counts: {} }, global: { plugins: [await makeRouter()] } })
    expect(wrapper.find('.kpi__value').text()).toBe('–')
  })
})
