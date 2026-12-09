import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises, config } from '@vue/test-utils'

vi.mock('@/stores/entities/schoolStores', async () => {
  const { reactive } = await vi.importActual('vue')
  const schedules = reactive({ items: [], loading: false, error: null, load: vi.fn(), add: vi.fn(), edit: vi.fn(), remove: vi.fn() })
  const subjects = reactive({ items: [{ subject_id: 3, name: 'Programmieren', short_name: 'POS' }], load: vi.fn() })
  const rooms = reactive({ items: [{ room_id: 5, name: 'EDV 2' }], load: vi.fn() })
  // #156 LE2 (decision P3): the teachers for the lesson dialog
  const classes = reactive({ assignable: { students: [], teachers: [{ user_id: 2, firstname: 'Anna', lastname: 'Lehrerin' }] }, loadAssignable: vi.fn(async () => {}) })
  return { useScheduleStore: () => schedules, useSubjectStore: () => subjects, useRoomStore: () => rooms, useClassStore: () => classes }
})
const slotStore = vi.hoisted(() => ({ add: vi.fn(), edit: vi.fn(), remove: vi.fn() }))
vi.mock('@/stores/entities/lessonSlotStore', () => ({ useLessonSlotStore: () => slotStore }))
const auth = vi.hoisted(() => ({ userRole: 'admin' }))
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => auth }))
vi.mock('vue-router', () => ({ useRoute: () => ({ query: {} }) }))

import SchedulesView from './SchedulesView.vue'
import { useClassStore, useScheduleStore } from '@/stores/entities/schoolStores'

config.global.stubs = { ...config.global.stubs, teleport: true }

// M36 (decision D1): the timetables; #147 FE14: cards, the detail with the
// week grid of its lessons, the form and deleting after typing the name
describe('SchedulesView', () => {
  const store = useScheduleStore()
  const SLOT = { slot_id: 1, day_of_week: 2, lesson_number: 1, start_time: '1970-01-01T08:00:00.000Z', end_time: '1970-01-01T08:50:00.000Z', subject_id: 3, room_id: 5, teacher_id: 2, teacher_name: 'Anna Lehrerin' }
  const SCHEDULES = [
    { schedule_id: 1, name: 'Semester 2026', valid_from: '2026-09-01', valid_to: '2027-01-31', classes: [{ class_id: 1 }], lesson_slots: [SLOT] },
    { schedule_id: 2, name: 'Semester 2020', valid_from: '2020-09-01', valid_to: '2021-01-31', classes: [], lesson_slots: [] },
  ]
  const mountIt = async (items = SCHEDULES) => {
    store.items = items
    store.load.mockResolvedValue(undefined)
    const wrapper = mount(SchedulesView, { attachTo: document.body })
    await flushPromises()
    return wrapper
  }
  beforeEach(() => {
    vi.clearAllMocks()
    auth.userRole = 'admin'
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 10, 19, 10, 0))
  })
  afterEach(() => { vi.useRealTimers(); document.body.innerHTML = '' })

  it('lists the timetables with their validity and marks the current one', async () => {
    const wrapper = await mountIt()
    const cards = wrapper.findAll('.schedule-card')
    expect(cards.map((c) => c.find('.schedule-card__name').text())).toEqual(['Semester 2026', 'Semester 2020'])
    expect(cards[0].text()).toContain('Aktuell')
    expect(cards[1].text()).not.toContain('Aktuell')
    expect(cards[0].text()).toContain('1 Klasse')
  })

  it('opens a timetable with its lessons in the week grid', async () => {
    const wrapper = await mountIt()
    await wrapper.find('.schedule-card__open').trigger('click')
    await flushPromises()
    expect(wrapper.find('h1').text()).toBe('Semester 2026')
    const lesson = wrapper.find('.week-grid__lesson')
    expect(lesson.text()).toContain('POS')
    expect(lesson.text()).toContain('EDV 2')
    // #153 FG1 (G4, decision P1): the teacher beside the room
    expect(lesson.find('.week-grid__teacher').text()).toBe('Anna Lehrerin')
    expect(lesson.text()).toContain('08:00')
    // day_of_week 2 is Tuesday, the second column
    expect(wrapper.findAll('.week-grid__day')[1].find('.week-grid__lesson').exists()).toBe(true)
  })

  it('lets an admin create a timetable', async () => {
    store.add.mockResolvedValue(undefined)
    const wrapper = await mountIt([])
    expect(wrapper.find('.ui-empty').text()).toContain('Noch keine Stundenpläne.')
    await wrapper.find('[data-test="new-schedule"]').trigger('click')
    await wrapper.find('#schedule-name').setValue('Semester 2027')
    await wrapper.find('#schedule-from').setValue('2027-02-01')
    await wrapper.find('#schedule-to').setValue('2027-07-01')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(store.add).toHaveBeenCalledWith({ name: 'Semester 2027', valid_from: '2027-02-01', valid_to: '2027-07-01' })
  })

  it('refuses an end before the start', async () => {
    const wrapper = await mountIt([])
    await wrapper.find('[data-test="new-schedule"]').trigger('click')
    await wrapper.find('#schedule-name').setValue('X')
    await wrapper.find('#schedule-from').setValue('2027-07-01')
    await wrapper.find('#schedule-to').setValue('2027-02-01')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.text()).toContain('Das Ende muss nach dem Beginn liegen.')
    expect(store.add).not.toHaveBeenCalled()
  })

  it('deletes after the exact name and is read-only for students', async () => {
    store.remove.mockResolvedValue(undefined)
    const wrapper = await mountIt()
    await wrapper.find('button[title="Löschen"]').trigger('click')
    await wrapper.find('#confirm-name').setValue('Semester 2026')
    await wrapper.find('[data-test="confirm-delete"]').trigger('click')
    await flushPromises()
    expect(store.remove).toHaveBeenCalledWith(1)

    auth.userRole = 'student'
    const reader = await mountIt()
    expect(reader.find('[data-test="new-schedule"]').exists()).toBe(false)
    expect(reader.find('button[title="Löschen"]').exists()).toBe(false)
  })

  // FE14 review: Sunday lessons show (day_of_week 7); closing the question
  // while the delete runs is no error
  it('shows the weekend when a timetable has lessons there', async () => {
    const sunday = { ...SLOT, slot_id: 2, day_of_week: 7 }
    const wrapper = await mountIt([{ ...SCHEDULES[0], lesson_slots: [SLOT, sunday] }])
    await wrapper.find('.schedule-card__open').trigger('click')
    await flushPromises()
    expect(wrapper.findAll('.week-grid__day')).toHaveLength(7)
    expect(wrapper.findAll('.week-grid__day')[6].find('.week-grid__lesson').exists()).toBe(true)
  })

  it('takes a finished delete as done even when the question was closed meanwhile', async () => {
    let finish
    store.remove.mockImplementation(() => new Promise((resolve) => { finish = resolve }))
    const wrapper = await mountIt()
    await wrapper.find('button[title="Löschen"]').trigger('click')
    await wrapper.find('#confirm-name').setValue('Semester 2026')
    await wrapper.find('[data-test="confirm-delete"]').trigger('click')
    await wrapper.find('[role="dialog"] .ui-dialog__head button').trigger('click')
    finish()
    await flushPromises()
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })

  // #156 LE2 (decisions P2–P5): the lesson editor
  describe('edit mode', () => {
    const openFirst = async (items) => {
      const wrapper = await mountIt(items)
      await wrapper.find('.schedule-card__open').trigger('click')
      await flushPromises()
      return wrapper
    }

    it('is offered to managers only', async () => {
      expect((await openFirst()).find('[data-test="edit-lessons"]').exists()).toBe(true)
      auth.userRole = 'teacher'
      const reader = await openFirst()
      expect(reader.find('[data-test="edit-lessons"]').exists()).toBe(false)
      expect(reader.find('.week-grid__lesson button').exists()).toBe(false)
    })

    it('adds a lesson and shows the reloaded timetable', async () => {
      const wrapper = await openFirst()
      await wrapper.find('[data-test="edit-lessons"]').trigger('click')
      await flushPromises()
      expect(useClassStore().loadAssignable).toHaveBeenCalledTimes(1)
      expect(wrapper.find('[data-test="edit-lessons"]').text()).toBe('Fertig')

      const added = { ...SCHEDULES[0].lesson_slots[0], slot_id: 2, lesson_number: 2, start_time: '1970-01-01T08:50:00.000Z', end_time: '1970-01-01T09:40:00.000Z', teacher_name: null }
      slotStore.add.mockResolvedValue({ slot_id: 2 })
      store.load.mockImplementation(async () => { store.items = [{ ...SCHEDULES[0], lesson_slots: [SCHEDULES[0].lesson_slots[0], added] }] })
      await wrapper.findAll('[data-test="add-lesson"]')[1].trigger('click')
      expect(wrapper.find('#lesson-teacher').text()).toContain('Anna Lehrerin')
      await wrapper.find('#lesson-form').trigger('submit')
      await flushPromises()

      expect(slotStore.add).toHaveBeenCalledWith(expect.objectContaining({ schedule_id: 1, day_of_week: 2, lesson_number: 2 }))
      expect(store.load).toHaveBeenCalled()
      expect(wrapper.find('#lesson-form').exists()).toBe(false)
      expect(wrapper.findAll('.week-grid__day')[1].findAll('.week-grid__lesson')).toHaveLength(2)
    })

    it('opens a lesson of the grid in the dialog', async () => {
      const wrapper = await openFirst()
      await wrapper.find('[data-test="edit-lessons"]').trigger('click')
      await wrapper.find('.week-grid__lesson button').trigger('click')
      expect(wrapper.find('[role="dialog"]').text()).toContain('Stunde bearbeiten')
      expect(wrapper.find('#lesson-start').element.value).toBe('08:00')
    })

    it('offers the first lesson in an empty timetable', async () => {
      const wrapper = await openFirst([SCHEDULES[1]])
      expect(wrapper.find('.ui-empty').text()).toContain('Stunden bearbeiten')
      await wrapper.find('.ui-empty [data-test="edit-lessons"]').trigger('click')
      await flushPromises()
      expect(wrapper.findAll('[data-test="add-lesson"]')).toHaveLength(5)

      auth.userRole = 'student'
      const reader = await openFirst([SCHEDULES[1]])
      expect(reader.find('.ui-empty').text()).toContain('In diesem Plan sind noch keine Stunden eingetragen.')
    })

    // LE3 review: failures say so
    it('says when the timetable can\'t be reloaded after a write, and retries', async () => {
      const wrapper = await openFirst()
      await wrapper.find('[data-test="edit-lessons"]').trigger('click')
      slotStore.remove.mockResolvedValue(true)
      store.load.mockRejectedValueOnce(new Error('offline'))
      await wrapper.find('.week-grid__lesson button').trigger('click')
      await wrapper.find('[data-test="delete-lesson"]').trigger('click')
      await wrapper.find('[data-test="confirm-delete-lesson"]').trigger('click')
      await flushPromises()
      expect(wrapper.find('[role="alert"]').text()).toContain('Der Stundenplan konnte nach dem Speichern nicht neu geladen werden.')

      store.load.mockResolvedValueOnce(undefined)
      await wrapper.find('[data-test="reload-lessons"]').trigger('click')
      await flushPromises()
      expect(wrapper.find('[data-test="reload-lessons"]').exists()).toBe(false)
    })

    it('tells the dialog when the teachers can\'t be loaded', async () => {
      useClassStore().loadAssignable.mockRejectedValueOnce(new Error('403'))
      const wrapper = await openFirst()
      await wrapper.find('[data-test="edit-lessons"]').trigger('click')
      await flushPromises()
      await wrapper.findAll('[data-test="add-lesson"]')[0].trigger('click')
      expect(wrapper.text()).toContain('Die Lehrkräfte konnten nicht geladen werden.')
    })

    it('leaves edit mode when the timetable is closed', async () => {
      const wrapper = await openFirst()
      await wrapper.find('[data-test="edit-lessons"]').trigger('click')
      await wrapper.find('.schedules__back').trigger('click')
      await wrapper.find('.schedule-card__open').trigger('click')
      await flushPromises()
      expect(wrapper.find('[data-test="add-lesson"]').exists()).toBe(false)
    })
  })
})
