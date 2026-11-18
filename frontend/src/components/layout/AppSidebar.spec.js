import { mount, flushPromises } from '@vue/test-utils'
import AppSidebar from './AppSidebar.vue'
import { makeRouter, signInAs } from './shellTestUtils'
import { useTaskStore } from '@/stores/entities/taskStore'
import { useNotificationStore } from '@/stores/notificationStore'

vi.mock('@/api/tasks', () => ({ fetchTasks: vi.fn(() => Promise.resolve([])) }))

// FE5 (W2, W3, T76): the labelled sidebar per role
describe('AppSidebar', () => {
  const mountAs = async (role, path = '/dashboard') => {
    signInAs(role)
    const router = makeRouter(path)
    await router.isReady()
    const wrapper = mount(AppSidebar, { global: { plugins: [router] } })
    await flushPromises()
    return { wrapper, router }
  }
  const labels = (wrapper) => wrapper.findAll('a.side-link').map((a) => a.find('.side-link__label').text())

  it('shows a student the main areas, the timetable and the grades', async () => {
    const { wrapper } = await mountAs('student')
    expect(labels(wrapper)).toEqual(['Übersicht', 'Aufgaben', 'Kalender', 'Chat', 'Dokumente', 'Notizen', 'Vorlagen', 'Stundenplan', 'Noten'])
    expect(wrapper.text()).not.toContain('Verwaltung')
  })

  it('shows a teacher the classes', async () => {
    const { wrapper } = await mountAs('teacher')
    expect(labels(wrapper)).toContain('Klassen')
    expect(labels(wrapper)).not.toContain('Noten')
  })

  it('shows admins and the superuser the administration behind the gear (T76)', async () => {
    for (const role of ['admin', 'superuser']) {
      const { wrapper } = await mountAs(role)
      expect(wrapper.text()).toContain('Verwaltung')
      expect(labels(wrapper)).toEqual(expect.arrayContaining(['Benutzer & Rechte', 'Audit-Log', 'Fächer', 'Räume', 'Abteilungen']))
      expect(wrapper.find('a[href="/adminusers"] svg').classes()).toContain('lucide-settings')
    }
  })

  it('marks the current page', async () => {
    const { wrapper } = await mountAs('teacher', '/tasklist')
    const current = wrapper.find('[aria-current="page"]')
    expect(current.text()).toContain('Aufgaben')
  })

  it('counts the open tasks, as the dashboard does, and the unread chat messages', async () => {
    signInAs('teacher')
    const taskStore = useTaskStore()
    taskStore.tasks = [
      { task_id: 1, status: 'TODO', parent_task_id: null },
      { task_id: 2, status: 'IN_PROGRESS', parent_task_id: null },
      { task_id: 3, status: 'COMPLETED', parent_task_id: null },
      { task_id: 4, status: 'TODO', parent_task_id: 1 },
    ]
    const notificationStore = useNotificationStore()
    notificationStore.notifications = [
      { notification_id: 1, type: 'chat_message', is_read: false },
      { notification_id: 2, type: 'task_assigned', is_read: false },
      { notification_id: 3, type: 'chat_message', is_read: true },
    ]
    const router = makeRouter()
    await router.isReady()
    const wrapper = mount(AppSidebar, { global: { plugins: [router] } })
    await flushPromises()
    const count = (label) => wrapper.findAll('a.side-link').find((a) => a.text().includes(label)).find('.side-link__count').text()
    expect(count('Aufgaben')).toBe('3, 3 offen')
    expect(count('Chat')).toBe('1, 1 ungelesen')
  })

  it('opens the task form with "Neue Aufgabe" (P1, UC-10)', async () => {
    const { wrapper, router } = await mountAs('teacher')
    await wrapper.find('.new-task-btn').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('TaskList')
    expect(router.currentRoute.value.query.new).toBe('1')
  })
})
