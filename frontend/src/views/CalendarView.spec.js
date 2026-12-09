import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { reactive } from 'vue'

const taskStore = vi.hoisted(() => ({
  tasks: [],
  getTasks: vi.fn(),
  moveDeadline: vi.fn(),
  editTask: vi.fn(),
  addTask: vi.fn(),
  editTaskWithSubtasks: vi.fn(),
}))
// reactive like the real store, so the views follow its changes
vi.mock('@/stores/entities/taskStore', async () => {
  const { reactive } = await vi.importActual('vue')
  const store = reactive(taskStore)
  return { useTaskStore: () => store }
})
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => reactive({ userId: 1 }) }))
const lessonSlotStore = vi.hoisted(() => ({ fetchMine: vi.fn() }))
// #147 FE16 (decision K15): the calendar's settings from the server
const settings = vi.hoisted(() => ({ calendar: {} }))
vi.mock('@/stores/settingsStore', () => ({ useSettingsStore: () => settings }))
vi.mock('@/stores/entities/lessonSlotStore', () => ({ useLessonSlotStore: () => lessonSlotStore }))

import CalendarView from './CalendarView.vue'
import { useTaskStore } from '@/stores/entities/taskStore'

const TASKS = [
  { task_id: 1, title: 'Mathe-Abgabe', deadline: '2026-11-10T14:30:00', status: 'TODO', priority_id: 2, created_by: 1 },
  { task_id: 2, title: 'Englisch-Referat', deadline: '2026-11-20T09:00:00', status: 'IN_PROGRESS', priority_id: 3, created_by: 1 },
  { task_id: 3, title: 'Erledigt', deadline: '2026-11-10T08:00:00', status: 'COMPLETED', priority_id: 1, created_by: 1 },
]
// decision K7: the own lessons with their names; Monday is 1 (the DTO)
const LESSONS = [
  { slot_id: 7, day_of_week: 1, start_time: '1970-01-01T08:00:00.000Z', end_time: '1970-01-01T08:50:00.000Z', subject_name: 'AM', class_name: '3AHIF', room_name: 'R101', teacher_id: 3, teacher_name: 'Peter Schmidt' },
  { slot_id: 8, day_of_week: 2, start_time: '1970-01-01T08:55:00.000Z', end_time: '1970-01-01T09:45:00.000Z', subject_name: 'POS', class_name: '4AHIF', room_name: 'R12', teacher_id: 1, teacher_name: 'Max Mustermann' },
]
const stubs = { TaskForm: { name: 'TaskForm', props: ['task', 'thread', 'serverError'], template: '<div class="task-form-stub" />' } }

const mountCalendar = async () => {
  const wrapper = mount(CalendarView, { global: { stubs }, attachTo: document.body })
  await flushPromises()
  return wrapper
}
const show = async (wrapper, label) => {
  await wrapper.findAll('[role="radio"]').find((r) => r.text() === label).trigger('click')
  await flushPromises()
}
const title = (wrapper) => wrapper.find('.cal-toolbar h1').text()
const dataTransfer = () => ({ setData: vi.fn(), effectAllowed: '' })
const dayCell = (wrapper, day) =>
  wrapper.findAll('.cal-month__cell:not(.is-outside)').find((cell) => cell.find('.cal-month__day').text() === day)
// decision K6: the completed task at 08:00 shows first, so chips are found by title
const chip = (scope, text = 'Mathe-Abgabe') => scope.findAll('.cal-chip').find((c) => c.text().includes(text))
const todayChip = (wrapper) => chip(wrapper.find('.cal-month__cell.is-today'))

// M28 (T60) and #147 FE11 (frames 10-2, 13-2): every view, the toolbar, the
// lessons, the phone agenda and the drag-and-drop moves
describe('CalendarView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers({ toFake: ['Date'] })
    // Tuesday, 10 November 2026
    vi.setSystemTime(new Date(2026, 10, 10, 10, 0, 0))
    taskStore.tasks = TASKS.map((task) => ({ ...task }))
    taskStore.getTasks.mockResolvedValue(undefined)
    taskStore.moveDeadline.mockResolvedValue(undefined)
    lessonSlotStore.fetchMine.mockResolvedValue(LESSONS)
    settings.calendar = { calendar_hide_completed: false, calendar_only_mine: false, calendar_show_lessons: true, calendar_day_start: 7 }
  })

  afterEach(() => {
    vi.useRealTimers()
    delete window.matchMedia
    document.body.innerHTML = ''
  })

  it('opens on the month with the tasks on their days', async () => {
    const wrapper = await mountCalendar()

    expect(title(wrapper)).toBe('November 2026')
    const today = wrapper.find('.cal-month__cell.is-today')
    expect(today.find('.cal-month__day').text()).toBe('10')
    expect(today.text()).toContain('Mathe-Abgabe')
    // decision K6: a completed task shows, green with a check, and can't be dragged
    const done = today.findAll('.cal-chip').find((c) => c.text().includes('Erledigt'))
    expect(done.classes()).toContain('tone-done')
    expect(done.attributes('draggable')).toBe('false')
    // the days of the months around it, and the weekend tinted
    expect(wrapper.findAll('.cal-month__cell')).toHaveLength(42)
    expect(wrapper.find('.cal-month__cell').classes()).toContain('is-outside')
    expect(dayCell(wrapper, '14').classes()).toContain('is-weekend')
  })

  it('pages through the months and back to today', async () => {
    const wrapper = await mountCalendar()

    await wrapper.find('[data-test="next"]').trigger('click')
    expect(title(wrapper)).toBe('Dezember 2026')
    await wrapper.find('[data-test="today"]').trigger('click')
    expect(title(wrapper)).toBe('November 2026')
  })

  // T12: Tag, Woche, Monat and Jahr switch the views
  it('shows the year with twelve months and opens one of them', async () => {
    const wrapper = await mountCalendar()
    await show(wrapper, 'Jahr')

    expect(title(wrapper)).toBe('2026')
    const months = wrapper.findAll('.cal-year__month')
    expect(months).toHaveLength(12)
    expect(months[10].classes()).toContain('is-current')
    expect(months[10].findAll('.cal-year__day.has-task')).toHaveLength(2)

    await months[2].trigger('click')
    expect(wrapper.find('[role="radio"][aria-checked="true"]').text()).toBe('Monat')
    expect(title(wrapper)).toBe('März 2026')
  })

  it('shows the week from Monday with lessons and tasks', async () => {
    const wrapper = await mountCalendar()
    await show(wrapper, 'Woche')

    expect(title(wrapper)).toBe('9.–15. November 2026')
    const heads = wrapper.findAll('.cal-week__head')
    expect(heads.map((d) => d.find('.cal-week__date').text())).toEqual(['9', '10', '11', '12', '13', '14', '15'])
    expect(heads[1].classes()).toContain('is-today')
    const columns = wrapper.findAll('.cal-grid__day')
    expect(columns[0].find('.cal-lesson').text()).toContain('AM')
    expect(columns[0].find('.cal-lesson').text()).toContain('R101')
    expect(columns[1].find('.cal-lesson').text()).toContain('POS')
    // #153 FG1 (G4): the teacher beside the room, but not the signed-in user (1) on their own
    expect(columns[0].find('.cal-lesson__meta').text()).toContain('R101 · Peter Schmidt')
    expect(columns[1].find('.cal-lesson').text()).not.toContain('Max Mustermann')
    const tuesday = wrapper.findAll('.cal-tasks')[1]
    expect(chip(tuesday).find('.cal-chip__time').text()).toBe('14:30')
    expect(tuesday.text()).toContain('Mathe-Abgabe')
  })

  // the week view filed a task by the UTC date of its deadline (review M28)
  it('files a task by its local date in every view', async () => {
    const deadline = new Date(2026, 10, 12, 0, 30).toISOString()
    taskStore.tasks = [{ task_id: 5, title: 'Mitternacht', deadline, status: 'TODO', priority_id: 2, created_by: 1 }]
    const wrapper = await mountCalendar()
    expect(dayCell(wrapper, '12').text()).toContain('Mitternacht')

    await show(wrapper, 'Woche')
    const columns = wrapper.findAll('.cal-tasks').map((c) => c.text())
    expect(columns[3]).toContain('Mitternacht')
    expect(columns[2]).not.toContain('Mitternacht')
  })

  it('shows one day and steps to the next', async () => {
    const wrapper = await mountCalendar()
    await show(wrapper, 'Tag')

    expect(title(wrapper)).toBe('Dienstag, 10. November 2026')
    expect(wrapper.findAll('.cal-week__head')).toHaveLength(1)
    expect(chip(wrapper.find('.cal-tasks')).find('.cal-chip__time').text()).toBe('14:30')
    expect(wrapper.find('.cal-grid__day .cal-lesson').text()).toContain('POS')

    await wrapper.find('[data-test="next"]').trigger('click')
    expect(title(wrapper)).toBe('Mittwoch, 11. November 2026')
  })

  // decision K8: the lessons in the month only on today; the toggle hides them
  it('shows the lessons on today in the month and hides them with the toggle', async () => {
    const wrapper = await mountCalendar()
    const toggle = wrapper.find('[data-test="lessons-toggle"]')
    expect(toggle.attributes('aria-pressed')).toBe('true')
    expect(wrapper.find('.cal-month__cell.is-today .cal-month__lesson').text()).toBe('08:55 POS 4AHIF')
    expect(dayCell(wrapper, '17').find('.cal-month__lesson').exists()).toBe(false)

    await toggle.trigger('click')
    expect(toggle.attributes('aria-pressed')).toBe('false')
    expect(wrapper.find('.cal-month__lesson').exists()).toBe(false)
    await show(wrapper, 'Woche')
    expect(wrapper.find('.cal-lesson').exists()).toBe(false)
  })

  // #147 FE16 (decision K15): the settings decide what the calendar shows
  describe('with the calendar settings', () => {
    it('hides completed tasks', async () => {
      settings.calendar.calendar_hide_completed = true
      const wrapper = await mountCalendar()
      expect(chip(wrapper, 'Mathe-Abgabe')).toBeTruthy()
      expect(chip(wrapper, 'Erledigt')).toBeUndefined()
    })

    it("shows only the user's own tasks", async () => {
      taskStore.tasks.push(
        { task_id: 4, title: 'Fremde Aufgabe', deadline: '2026-11-10T11:00:00', status: 'TODO', priority_id: 2, created_by: 9 },
        { task_id: 5, title: 'Zugewiesen', deadline: '2026-11-10T12:00:00', status: 'TODO', priority_id: 2, created_by: 9, assigned_to: 1 },
      )
      settings.calendar.calendar_only_mine = true
      const wrapper = await mountCalendar()
      expect(chip(wrapper, 'Fremde Aufgabe')).toBeUndefined()
      expect(chip(wrapper, 'Zugewiesen')).toBeTruthy()
    })

    it('starts with the lessons hidden, and the toggle still shows them', async () => {
      settings.calendar.calendar_show_lessons = false
      const wrapper = await mountCalendar()
      const toggle = wrapper.find('[data-test="lessons-toggle"]')
      expect(toggle.attributes('aria-pressed')).toBe('false')
      expect(wrapper.find('.cal-month__lesson').exists()).toBe(false)
      await toggle.trigger('click')
      expect(wrapper.find('.cal-month__lesson').exists()).toBe(true)
    })

    it('opens the time grid at the chosen hour', async () => {
      settings.calendar.calendar_day_start = 9
      const wrapper = await mountCalendar()
      await show(wrapper, 'Woche')
      expect(wrapper.findComponent({ name: 'CalendarWeekView' }).props('dayStart')).toBe(9)
    })
  })

  it('names the priorities in a legend', async () => {
    const wrapper = await mountCalendar()
    expect(wrapper.find('.cal-legend').text()).toContain('Dringend')
    expect(wrapper.find('.cal-legend').text()).toContain('Niedrig')
  })

  // decision K9: the form with comments and remarks
  it('opens a task in the form on click', async () => {
    const wrapper = await mountCalendar()

    await todayChip(wrapper).trigger('click')

    const form = wrapper.findComponent({ name: 'TaskForm' })
    expect(form.props('task')).toMatchObject({ task_id: 1 })
    expect(form.props('thread')).not.toBe(false)
  })

  // review M28: the month view follows the store, so a save shows at once
  it('shows a task saved in the form without a reload', async () => {
    const store = useTaskStore()
    taskStore.editTask.mockImplementation(async (id, data) => {
      store.tasks = store.tasks.map((t) => (t.task_id === id ? { ...t, ...data } : t))
    })
    const wrapper = await mountCalendar()
    await todayChip(wrapper).trigger('click')

    wrapper.findComponent({ name: 'TaskForm' }).vm.$emit('save', { task_id: 1, title: 'Mathe-Abgabe (neu)', deadline: '2026-11-12T14:30:00' })
    await flushPromises()

    expect(dayCell(wrapper, '12').text()).toContain('Mathe-Abgabe (neu)')
    expect(wrapper.find('.cal-month__cell.is-today').text()).not.toContain('Mathe-Abgabe')
  })

  it('moves a task to another day in the month, keeping its time', async () => {
    const wrapper = await mountCalendar()
    const target = dayCell(wrapper, '12')

    await todayChip(wrapper).trigger('dragstart', { dataTransfer: dataTransfer() })
    await target.trigger('dragover')
    expect(target.classes()).toContain('drag-over')
    await target.trigger('drop')
    await flushPromises()

    expect(taskStore.moveDeadline).toHaveBeenCalledWith(1, new Date(2026, 10, 12, 14, 30, 0).toISOString())
    expect(taskStore.getTasks).toHaveBeenCalledTimes(2)
  })

  it('moves a task in the week view', async () => {
    const wrapper = await mountCalendar()
    await show(wrapper, 'Woche')

    await chip(wrapper.findAll('.cal-tasks')[1]).trigger('dragstart', { dataTransfer: dataTransfer() })
    await wrapper.findAll('.cal-tasks')[3].trigger('drop')
    await flushPromises()

    expect(taskStore.moveDeadline).toHaveBeenCalledWith(1, new Date(2026, 10, 12, 14, 30, 0).toISOString())
  })

  it('moves a task to the next day by dropping it on the arrow in the day view', async () => {
    const wrapper = await mountCalendar()
    await show(wrapper, 'Tag')

    await chip(wrapper.find('.cal-tasks')).trigger('dragstart', { dataTransfer: dataTransfer() })
    await wrapper.find('[data-test="next"]').trigger('drop')
    await flushPromises()

    expect(taskStore.moveDeadline).toHaveBeenCalledWith(1, new Date(2026, 10, 11, 14, 30, 0).toISOString())
  })

  it("refuses to move a graded submission of someone else's task", async () => {
    taskStore.tasks[0] = { ...taskStore.tasks[0], created_by: 2, is_student_submission_locked: true }
    const wrapper = await mountCalendar()
    const target = dayCell(wrapper, '12')

    // FE11 review: the chip can't be dragged at all
    expect(todayChip(wrapper).attributes('draggable')).toBe('false')
    await todayChip(wrapper).trigger('dragstart', { dataTransfer: dataTransfer() })
    await target.trigger('drop')
    await flushPromises()

    expect(taskStore.moveDeadline).not.toHaveBeenCalled()
  })

  // FE11 review: the lessons failing doesn't hide the tasks
  it('shows the tasks when only the lessons fail', async () => {
    lessonSlotStore.fetchMine.mockRejectedValueOnce(new Error('403'))
    const wrapper = await mountCalendar()
    expect(todayChip(wrapper).exists()).toBe(true)
    expect(wrapper.find('.cal-error').text()).toContain('Die Stunden konnten nicht geladen werden.')
  })

  // FE11 review: the creator moves a graded submission even with the id as text
  it('lets the creator move a graded submission', async () => {
    taskStore.tasks[0] = { ...taskStore.tasks[0], created_by: '1', is_student_submission_locked: true }
    const wrapper = await mountCalendar()
    await todayChip(wrapper).trigger('dragstart', { dataTransfer: dataTransfer() })
    await dayCell(wrapper, '12').trigger('drop')
    await flushPromises()
    expect(taskStore.moveDeadline).toHaveBeenCalled()
  })

  // FE11 review: a save error shows in the form, not behind it
  it('shows a save error in the open form', async () => {
    taskStore.editTask.mockRejectedValueOnce({ response: { data: { message: 'Titel zu kurz' } } })
    const wrapper = await mountCalendar()
    await todayChip(wrapper).trigger('click')
    wrapper.findComponent({ name: 'TaskForm' }).vm.$emit('save', { task_id: 1, title: 'X' })
    await flushPromises()
    const form = wrapper.findComponent({ name: 'TaskForm' })
    expect(form.exists()).toBe(true)
    expect(form.props('serverError')).toBe('Titel zu kurz')
  })

  it('says when the calendar could not load and loads again', async () => {
    taskStore.getTasks.mockRejectedValueOnce(new Error('offline'))
    const wrapper = await mountCalendar()
    expect(wrapper.find('.cal-error').text()).toContain('Der Kalender konnte nicht geladen werden.')

    await wrapper.find('.cal-error button').trigger('click')
    await flushPromises()
    expect(wrapper.find('.cal-error').exists()).toBe(false)
  })

  // FE11 (frame 10-2 on phones): dots per day and the selected day's agenda
  describe('on phones', () => {
    beforeEach(() => {
      window.matchMedia = vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
    })

    it("shows dots in the month and today's tasks and lessons in the agenda", async () => {
      const wrapper = await mountCalendar()

      expect(wrapper.find('.cal-month--compact').exists()).toBe(true)
      expect(wrapper.find('.cal-month__cell.is-today').findAll('.cal-month__dot')).toHaveLength(2)
      const agenda = wrapper.find('.cal-agenda')
      expect(agenda.find('h2').text()).toBe('Dienstag, 10. November')
      expect(agenda.text()).toContain('Mathe-Abgabe')
      expect(agenda.find('.cal-agenda__lesson').text()).toContain('08:55')
      expect(agenda.find('.cal-agenda__lesson').text()).toContain('POS')
    })

    it('lists the tasks of the day tapped', async () => {
      const wrapper = await mountCalendar()

      await dayCell(wrapper, '20').trigger('click')
      const agenda = wrapper.find('.cal-agenda')
      expect(agenda.find('h2').text()).toBe('Freitag, 20. November')
      expect(agenda.text()).toContain('Englisch-Referat')
      expect(agenda.find('.cal-agenda__lesson').exists()).toBe(false)
      expect(dayCell(wrapper, '20').attributes('aria-pressed')).toBe('true')
    })

    // FE11 review: a month opened from the year view brings its agenda along
    it('shows the agenda of a month opened from the year', async () => {
      const wrapper = await mountCalendar()
      await show(wrapper, 'Jahr')
      await wrapper.findAll('.cal-year__month')[2].trigger('click')
      expect(wrapper.find('.cal-agenda h2').text()).toBe('Sonntag, 1. März')
    })

    it('shows the week and the day as agendas', async () => {
      const wrapper = await mountCalendar()
      await show(wrapper, 'Woche')
      expect(wrapper.findAll('.cal-agenda')).toHaveLength(7)
      await show(wrapper, 'Tag')
      expect(wrapper.findAll('.cal-agenda')).toHaveLength(1)
      expect(wrapper.find('.cal-agenda').text()).toContain('Mathe-Abgabe')
    })
  })
})
