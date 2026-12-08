import { shallowMount, flushPromises, enableAutoUnmount } from '@vue/test-utils'
import DashboardView from './DashboardView.vue'
import { useAuthStore } from '@/stores/authStore'
import { useMetricsStore } from '@/stores/metricsStore'
import { useTaskStore } from '@/stores/entities/taskStore'
import { useNoteStore } from '@/stores/entities/noteStore'
import router from '@/router'

// FA-30 to FA-35, UC-03, T83; #147 FE7 (frames 1-2, 4-2, 14-2, 16-2)
// the shared clock (useNow) runs while any component uses it: unmount after each test
enableAutoUnmount(afterEach)

describe('DashboardView', () => {
  const mountAs = async (role, counts) => {
    useAuthStore.mockReturnValue({ userId: 2, userRole: role, userDetails: { firstname: 'Anna' } })
    const load = vi.spyOn(useMetricsStore(), 'loadDashboardCounts').mockResolvedValue(counts)
    const taskStore = useTaskStore()
    vi.spyOn(taskStore, 'getTasks').mockImplementation(async () => {
      const today = new Date()
      taskStore.tasks = [
        { task_id: 1, status: 'TODO', deadline: today.toISOString() },
        { task_id: 2, status: 'COMPLETED', deadline: today.toISOString() },
        { task_id: 3, status: 'IN_PROGRESS', deadline: null },
      ]
    })
    const noteStore = useNoteStore()
    vi.spyOn(noteStore, 'getNotes').mockImplementation(async () => { noteStore.notes = [{}, {}] })
    const wrapper = shallowMount(DashboardView)
    await flushPromises()
    return { wrapper, load }
  }

  it("loads the counts of the user's role and hands them to the greeting and the strip", async () => {
    const { wrapper, load } = await mountAs('teacher', { openTasks: 12, classes: 4, ownDocuments: 7, toGrade: 3 })
    expect(load).toHaveBeenCalledWith({ userId: 2, role: 'teacher' })
    expect(wrapper.findComponent({ name: 'DashboardGreeting' }).props('toGrade')).toBe(3)
    const strip = wrapper.findComponent({ name: 'KpiStrip' })
    expect(strip.props('role')).toBe('teacher')
    expect(strip.props('counts')).toMatchObject({ openTasks: 12, classes: 4, ownDocuments: 7, notes: 2 })
  })

  it('counts the open tasks and what is due today from the loaded tasks', async () => {
    const { wrapper } = await mountAs('student', { openTasks: null, grades: 1 })
    expect(wrapper.findComponent({ name: 'KpiStrip' }).props('counts')).toMatchObject({ openTasks: 2, dueToday: 1, grades: 1 })
  })

  it('places the panels in the order of the frame (left, then right)', async () => {
    const { wrapper } = await mountAs('teacher', {})
    const names = (selector) => wrapper.find(selector).findAll('*').map((c) => c.element.tagName.toLowerCase()).filter((n) => n.endsWith('-stub'))
    expect(names('.dashboard__main')).toEqual(['due-soon-list-stub', 'project-progress-list-stub', 'trend-chart-stub'])
    expect(names('.dashboard__side')).toEqual(['today-lessons-stub', 'status-distribution-chart-stub', 'top-members-list-stub', 'quick-note-stub'])
  })

  it('counts a new note right away (the store adds it to its list)', async () => {
    const { wrapper } = await mountAs('teacher', {})
    useNoteStore().notes.push({})
    await flushPromises()
    expect(wrapper.findComponent({ name: 'KpiStrip' }).props('counts').notes).toBe(3)
  })

  it('hides the floating "+": the greeting has "Neue Aufgabe" (frame 4-2)', () => {
    const dashboard = router.getRoutes().find((route) => route.name === 'Dashboard')
    expect(dashboard.meta.fab).toBe(false)
  })

  // FE7 review: "Heute fällig" counts again when the day changes
  it('counts what is due today again after midnight', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
    vi.setSystemTime(new Date(2026, 10, 17, 23, 59))
    useAuthStore.mockReturnValue({ userId: 2, userRole: 'student', userDetails: { firstname: 'Felix' } })
    vi.spyOn(useMetricsStore(), 'loadDashboardCounts').mockResolvedValue({})
    const taskStore = useTaskStore()
    vi.spyOn(taskStore, 'getTasks').mockImplementation(async () => {
      taskStore.tasks = [{ task_id: 1, status: 'TODO', deadline: new Date(2026, 10, 18, 12, 0).toISOString() }]
    })
    vi.spyOn(useNoteStore(), 'getNotes').mockResolvedValue()
    const wrapper = shallowMount(DashboardView)
    await flushPromises()
    const dueToday = () => wrapper.findComponent({ name: 'KpiStrip' }).props('counts').dueToday
    expect(dueToday()).toBe(0)
    vi.advanceTimersByTime(2 * 60 * 1000)
    await flushPromises()
    expect(dueToday()).toBe(1)
    vi.useRealTimers()
  })
})
