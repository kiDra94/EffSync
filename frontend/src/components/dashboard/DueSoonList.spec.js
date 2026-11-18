import { mount } from '@vue/test-utils'
import DueSoonList from './DueSoonList.vue'
import { makeRouter } from './dashboardTestUtils'
import { useTaskStore } from '@/stores/entities/taskStore'

// #147 FE7 (frame 1-2): the next deadlines with date tiles and chips
describe('DueSoonList', () => {
  const now = new Date(2026, 10, 17, 9, 0)
  const task = (id, deadline, extra = {}) => ({ task_id: id, title: `Aufgabe ${id}`, status: 'TODO', parent_task_id: null, deadline, ...extra })

  const mountWith = async (tasks) => {
    useTaskStore().tasks = tasks
    return mount(DueSoonList, { props: { now }, global: { plugins: [await makeRouter()] } })
  }

  it('lists the open tasks by deadline, at most five, the overdue first', async () => {
    const wrapper = await mountWith([
      task(1, '2026-11-20T23:59:00'),
      task(2, '2026-11-13T23:59:00'),
      task(3, '2026-11-18T12:00:00'),
      task(4, null),
      task(5, '2026-11-19T08:00:00', { status: 'COMPLETED' }),
      task(6, '2026-11-25T08:00:00'),
      task(7, '2026-11-26T08:00:00'),
      task(8, '2026-12-01T08:00:00'),
    ])
    const rows = wrapper.findAll('.due-item')
    expect(rows.map((r) => r.find('.due-item__title').text())).toEqual(['Aufgabe 2', 'Aufgabe 3', 'Aufgabe 1', 'Aufgabe 6', 'Aufgabe 7'])
    expect(rows[0].find('.due-item__date').text()).toBe('Fr 13')
    expect(rows[0].find('.ui-tone-chip').text()).toContain('Überfällig seit 4 Tagen')
    expect(rows[1].find('.ui-tone-chip').text()).toContain('morgen fällig')
  })

  it('names the subtasks of a project and links each task to itself', async () => {
    const wrapper = await mountWith([
      task(1, '2026-11-18T12:00:00'),
      task(2, null, { parent_task_id: 1, status: 'COMPLETED' }),
      task(3, null, { parent_task_id: 1 }),
    ])
    const row = wrapper.find('.due-item')
    expect(row.find('.due-item__sub').text()).toBe('1/2 Teilaufgaben')
    expect(row.attributes('href')).toBe('/tasklist?task=1')
  })

  it('says when nothing is due', async () => {
    const wrapper = await mountWith([task(1, null)])
    expect(wrapper.text()).toContain('Nichts fällig. Gut gemacht.')
  })
})
