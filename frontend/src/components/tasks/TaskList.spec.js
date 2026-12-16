import { mount, flushPromises } from '@vue/test-utils'
import TaskList from './TaskList.vue'

vi.mock('vue-router', () => ({ useRouter: () => ({ push: vi.fn() }) }))

// #147 FE8 (decision Q7): the compact list view next to the board
describe('TaskList', () => {
  const now = new Date(2026, 10, 17, 9, 0)
  const tasks = [
    // the student (user 4) created the project (#174 SR5: who may move it)
    { task_id: 1, created_by: 4, title: 'Projekt', status: 'IN_PROGRESS', priority_id: 3, progress: 40, deadline: new Date(2026, 10, 18, 12, 0).toISOString() },
    { task_id: 2, title: 'Teil', status: 'TODO', parent_task_id: 1 },
    { task_id: 3, title: 'Referat', status: 'COMPLETED', priority_id: 1, progress: 100, deadline: null },
  ]
  const mountIt = (list = tasks) => mount(TaskList, { props: { tasks: list, allTasks: tasks, userId: 4, role: 'student', now }, attachTo: document.body })
  afterEach(() => { document.body.innerHTML = '' })

  it('shows one row per project with its status chip, priority and due chip', () => {
    const rows = mountIt().findAll('.trow')
    expect(rows.map((r) => r.find('.trow__title').text())).toEqual(['Projekt', 'Teil', 'Referat'])
    expect(rows[0].find('.ui-tone-chip.tone-progress').text()).toBe('In Arbeit')
    expect(rows[0].find('.ui-prio').text()).toBe('Hoch')
    expect(rows[0].text()).toContain('morgen fällig')
    expect(rows[2].find('.trow__due').text()).toBe('Kein Termin')
  })

  // FE8 review: the subtasks under their project, indented; one without its project on its own
  it('lists the subtasks under their project', () => {
    const rows = mountIt().findAll('.trow')
    expect(rows.map((r) => r.find('.trow__title').text())).toEqual(['Projekt', 'Teil', 'Referat'])
    expect(rows[1].classes()).toContain('trow--sub')
    const alone = mountIt([tasks[1]]).findAll('.trow')
    expect(alone.map((r) => r.find('.trow__title').text())).toEqual(['Teil'])
  })

  it('opens a task and moves it through its menu', async () => {
    const wrapper = mountIt()
    await wrapper.find('.trow__open').trigger('click')
    expect(wrapper.emitted('open')[0][0]).toMatchObject({ task_id: 1 })
    await wrapper.find('.trow .ui-menu__button').trigger('click')
    ;[...document.querySelectorAll('[role="menuitem"]')].find((i) => i.textContent.includes('In Prüfung')).click()
    await flushPromises()
    expect(wrapper.emitted('move')[0]).toEqual([expect.objectContaining({ task_id: 1 }), 'IN_REVIEW'])
  })

  it('says when no task matches the filters', () => {
    expect(mountIt([]).text()).toContain('Keine Aufgaben gefunden.')
  })
})
