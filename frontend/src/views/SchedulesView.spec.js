import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises, config } from '@vue/test-utils'

vi.mock('@/stores/entities/schoolStores', async () => {
  const { reactive } = await vi.importActual('vue')
  const schedules = reactive({ items: [], loading: false, error: null, load: vi.fn(), add: vi.fn(), edit: vi.fn(), remove: vi.fn() })
  const subjects = reactive({ items: [{ subject_id: 3, name: 'Programmieren', short_name: 'POS' }], load: vi.fn() })
  const rooms = reactive({ items: [{ room_id: 5, name: 'EDV 2' }], load: vi.fn() })
  return { useScheduleStore: () => schedules, useSubjectStore: () => subjects, useRoomStore: () => rooms }
})
const auth = vi.hoisted(() => ({ userRole: 'admin' }))
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => auth }))
vi.mock('vue-router', () => ({ useRoute: () => ({ query: {} }) }))

import SchedulesView from './SchedulesView.vue'
import { useScheduleStore } from '@/stores/entities/schoolStores'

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
})
