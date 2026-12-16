import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ScheduleWeekGrid from './ScheduleWeekGrid.vue'

// #156 LE2 (decision P2): in edit mode a lesson opens the dialog and every
// day has a button to add one; outside of it the grid is read-only
describe('ScheduleWeekGrid', () => {
  const SLOT = { slot_id: 1, day_of_week: 2, lesson_number: 1, start_time: '1970-01-01T08:00:00.000Z', end_time: '1970-01-01T08:50:00.000Z', subject_id: 3, room_id: 5, teacher_name: 'Anna Lehrerin' }
  const mountIt = (editable) => mount(ScheduleWeekGrid, {
    props: { slots: [SLOT], subjects: [{ subject_id: 3, name: 'Programmieren', short_name: 'POS' }], rooms: [{ room_id: 5, name: 'EDV 2' }], editable },
  })

  it('shows the lessons read-only without edit mode', () => {
    const wrapper = mountIt(false)
    expect(wrapper.find('.week-grid__lesson').text()).toContain('POS')
    expect(wrapper.find('.week-grid__lesson button').exists()).toBe(false)
    expect(wrapper.find('[data-test="add-lesson"]').exists()).toBe(false)
  })

  it('opens a lesson and adds one to a day in edit mode', async () => {
    const wrapper = mountIt(true)
    await wrapper.find('.week-grid__lesson button').trigger('click')
    expect(wrapper.emitted('edit')).toEqual([[SLOT]])

    const adds = wrapper.findAll('[data-test="add-lesson"]')
    expect(adds).toHaveLength(5)
    expect(adds[3].attributes('aria-label')).toBe('Stunde am Donnerstag hinzufügen')
    await adds[3].trigger('click')
    expect(wrapper.emitted('add')).toEqual([[4]])
  })

  it('says "Frei" only outside of edit mode', () => {
    expect(mountIt(false).findAll('.week-grid__free')).toHaveLength(4)
    expect(mountIt(true).findAll('.week-grid__free')).toHaveLength(0)
  })
})
