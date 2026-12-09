import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises, config } from '@vue/test-utils'

const store = vi.hoisted(() => ({ add: vi.fn(), edit: vi.fn(), remove: vi.fn() }))
vi.mock('@/stores/entities/lessonSlotStore', () => ({ useLessonSlotStore: () => store }))

import LessonSlotDialog from './LessonSlotDialog.vue'

config.global.stubs = { ...config.global.stubs, teleport: true }

// #156 LE2 (decisions P2–P5): one lesson of a timetable, added, changed or
// deleted in a dialog; overlaps and an end before the start are refused here
// already, the server's answer is shown
describe('LessonSlotDialog', () => {
  const at = (clock) => `1970-01-01T${clock}:00.000Z`
  const SLOT = { slot_id: 1, schedule_id: 1, day_of_week: 2, lesson_number: 1, start_time: at('08:00'), end_time: at('08:50'), subject_id: 3, room_id: 5, teacher_id: 2 }
  const props = (extra = {}) => ({
    scheduleId: 1,
    slots: [SLOT],
    subjects: [{ subject_id: 3, name: 'Programmieren', short_name: 'POS' }],
    rooms: [{ room_id: 5, name: 'EDV 2' }, { room_id: 6, name: 'EDV 3' }],
    teachers: [{ user_id: 2, firstname: 'Anna', lastname: 'Lehrerin' }],
    ...extra,
  })
  const mountIt = (extra) => mount(LessonSlotDialog, { props: props(extra), attachTo: document.body })
  // the selects carry the option's index; 0 is "—"
  const choose = (wrapper, id, index) => wrapper.find(id).setValue(String(index))
  const submit = async (wrapper) => {
    await wrapper.find('form').trigger('submit')
    await flushPromises()
  }

  beforeEach(() => vi.clearAllMocks())
  afterEach(() => { document.body.innerHTML = '' })

  it('adds a lesson after the day\'s last one', async () => {
    store.add.mockResolvedValue({ slot_id: 9 })
    const wrapper = mountIt({ day: 2 })

    expect(wrapper.find('[role="dialog"]').text()).toContain('Stunde hinzufügen')
    expect(wrapper.find('#lesson-number').element.value).toBe('2')
    expect(wrapper.find('#lesson-start').element.value).toBe('08:50')
    expect(wrapper.find('#lesson-end').element.value).toBe('09:40')
    await choose(wrapper, '#lesson-subject', 1)
    await submit(wrapper)

    expect(store.add).toHaveBeenCalledWith({
      schedule_id: 1,
      day_of_week: 2,
      lesson_number: 2,
      start_time: at('08:50'),
      end_time: at('09:40'),
      subject_id: 3,
      room_id: null,
      teacher_id: null,
    })
    expect(wrapper.emitted('saved')).toHaveLength(1)
  })

  it('starts an empty day with the 1st lesson at 08:00', async () => {
    const wrapper = mountIt({ day: 4 })
    expect(wrapper.find('#lesson-day').element.value).toBe('3')
    expect(wrapper.find('#lesson-number').element.value).toBe('1')
    expect(wrapper.find('#lesson-start').element.value).toBe('08:00')
    expect(wrapper.find('#lesson-end').element.value).toBe('08:50')
  })

  it('changes a lesson and can clear its teacher', async () => {
    store.edit.mockResolvedValue(SLOT)
    const wrapper = mountIt({ lesson: SLOT })

    expect(wrapper.find('[role="dialog"]').text()).toContain('Stunde bearbeiten')
    expect(wrapper.find('#lesson-start').element.value).toBe('08:00')
    expect(wrapper.find('#lesson-teacher').text()).toContain('Anna Lehrerin')
    await choose(wrapper, '#lesson-room', 2)
    await choose(wrapper, '#lesson-teacher', 0)
    await submit(wrapper)

    // only what changed (LE2 review: the API checks the times only when sent)
    expect(store.edit).toHaveBeenCalledWith(1, { room_id: 6, teacher_id: null })
    expect(wrapper.emitted('saved')).toHaveLength(1)
  })

  it('moves a lesson within its own place and sends the new time', async () => {
    store.edit.mockResolvedValue(SLOT)
    const wrapper = mountIt({ lesson: SLOT })
    await wrapper.find('#lesson-start').setValue('08:10')
    await submit(wrapper)
    expect(store.edit).toHaveBeenCalledWith(1, { start_time: at('08:10') })
  })

  // LE2 review: older data, kept as it is where nothing changes
  describe('older lessons', () => {
    const twin = { ...SLOT, slot_id: 2, room_id: 6 }

    it('changes the room of a lesson that already overlaps another', async () => {
      store.edit.mockResolvedValue(twin)
      const wrapper = mountIt({ lesson: twin, slots: [SLOT, twin] })
      await choose(wrapper, '#lesson-room', 1)
      await submit(wrapper)
      expect(store.edit).toHaveBeenCalledWith(2, { room_id: 5 })
    })

    it('closes without a request when nothing changed', async () => {
      const wrapper = mountIt({ lesson: SLOT })
      await submit(wrapper)
      expect(store.edit).not.toHaveBeenCalled()
      expect(wrapper.emitted('close')).toHaveLength(1)
    })

    // LE3 review: a new room needs no number or times
    it('changes the room of a lesson without a number, and asks for one when it moves', async () => {
      store.edit.mockResolvedValue(SLOT)
      const legacy = { ...SLOT, lesson_number: null }
      const wrapper = mountIt({ lesson: legacy, slots: [legacy] })
      expect(wrapper.find('#lesson-number').element.value).toBe('')
      await choose(wrapper, '#lesson-room', 2)
      await submit(wrapper)
      expect(store.edit).toHaveBeenCalledWith(1, { room_id: 6 })

      store.edit.mockClear()
      const moving = mountIt({ lesson: legacy, slots: [legacy] })
      await moving.find('#lesson-start').setValue('09:00')
      await moving.find('#lesson-end').setValue('09:50')
      await submit(moving)
      expect(moving.text()).toContain('Gib eine Stundennummer ab 1 ein.')
      expect(store.edit).not.toHaveBeenCalled()
    })

    it('counts the seconds and names a lesson without a number', async () => {
      const late = { ...SLOT, slot_id: 3, lesson_number: null, end_time: '1970-01-01T08:50:30.000Z' }
      const wrapper = mountIt({ day: 2, slots: [late] })
      await wrapper.find('#lesson-start').setValue('08:50')
      await wrapper.find('#lesson-end').setValue('09:40')
      await submit(wrapper)
      expect(wrapper.text()).toContain('Überschneidet sich mit einer anderen Stunde (08:00–08:50).')
      expect(store.add).not.toHaveBeenCalled()
    })

    it('ends a late lesson before midnight', () => {
      const evening = { ...SLOT, start_time: at('22:40'), end_time: at('23:30') }
      const wrapper = mountIt({ day: 2, slots: [evening] })
      expect(wrapper.find('#lesson-start').element.value).toBe('23:30')
      expect(wrapper.find('#lesson-end').element.value).toBe('23:59')
    })
  })

  it('deletes a lesson after asking once', async () => {
    store.remove.mockResolvedValue(true)
    const wrapper = mountIt({ lesson: SLOT })

    await wrapper.find('[data-test="delete-lesson"]').trigger('click')
    expect(store.remove).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Diese Stunde wirklich löschen?')
    await wrapper.find('[data-test="confirm-delete-lesson"]').trigger('click')
    await flushPromises()

    expect(store.remove).toHaveBeenCalledWith(1)
    expect(wrapper.emitted('saved')).toHaveLength(1)
  })

  it('refuses an overlap with another lesson of the day before sending', async () => {
    const wrapper = mountIt({ day: 2 })
    await wrapper.find('#lesson-number').setValue('3')
    await wrapper.find('#lesson-start').setValue('08:30')
    await wrapper.find('#lesson-end').setValue('09:00')
    await submit(wrapper)

    expect(wrapper.text()).toContain('Überschneidet sich mit der 1. Stunde (08:00–08:50).')
    expect(store.add).not.toHaveBeenCalled()

    // the same number at another time
    await wrapper.find('#lesson-number').setValue('1')
    await wrapper.find('#lesson-start').setValue('12:00')
    await wrapper.find('#lesson-end').setValue('12:50')
    await submit(wrapper)
    expect(store.add).not.toHaveBeenCalled()
  })

  it('wants a number from 1, both times, and the end after the start', async () => {
    const wrapper = mountIt({ day: 3 })
    await wrapper.find('#lesson-number').setValue('0')
    await wrapper.find('#lesson-start').setValue('10:00')
    await wrapper.find('#lesson-end').setValue('09:00')
    await submit(wrapper)
    expect(wrapper.text()).toContain('Gib eine Stundennummer ab 1 ein.')
    expect(wrapper.text()).toContain('Das Ende muss nach dem Beginn liegen.')

    await wrapper.find('#lesson-number').setValue('1')
    await wrapper.find('#lesson-end').setValue('')
    await submit(wrapper)
    expect(wrapper.text()).toContain('Gib Beginn und Ende an.')
    expect(store.add).not.toHaveBeenCalled()
  })

  // LE3 review
  it('suggests the next lesson of another weekday while adding', async () => {
    const wrapper = mountIt({ day: 2 })
    expect(wrapper.find('#lesson-start').element.value).toBe('08:50')
    await wrapper.find('#lesson-day').setValue('3') // Thursday
    expect(wrapper.find('#lesson-number').element.value).toBe('1')
    expect(wrapper.find('#lesson-start').element.value).toBe('08:00')

    // typed values stay
    await wrapper.find('#lesson-start').setValue('10:00')
    await wrapper.find('#lesson-day').setValue('1') // Tuesday
    expect(wrapper.find('#lesson-start').element.value).toBe('10:00')
  })

  it('keeps the lesson\'s teacher and says when the list is missing', () => {
    const wrapper = mountIt({ lesson: { ...SLOT, teacher_name: 'Anna Lehrerin' }, teachers: [], teachersFailed: true })
    expect(wrapper.find('#lesson-teacher').text()).toContain('Anna Lehrerin')
    expect(wrapper.text()).toContain('Die Lehrkräfte konnten nicht geladen werden.')
  })

  it('doesn\'t save while the delete question is open', async () => {
    const wrapper = mountIt({ lesson: SLOT })
    await wrapper.find('[data-test="delete-lesson"]').trigger('click')
    await choose(wrapper, '#lesson-room', 2)
    await submit(wrapper)
    expect(store.edit).not.toHaveBeenCalled()
  })

  it('shows the server\'s answer and stays open', async () => {
    store.add.mockRejectedValue({ response: { data: { message: 'Fehlende Rolle oder Berechtigung' } } })
    const wrapper = mountIt({ day: 3 })
    await submit(wrapper)

    expect(wrapper.find('[role="alert"]').text()).toBe('Fehlende Rolle oder Berechtigung')
    expect(wrapper.emitted('saved')).toBeUndefined()
  })
})
