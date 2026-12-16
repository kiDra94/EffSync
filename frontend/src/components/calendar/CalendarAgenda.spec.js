import { mount } from '@vue/test-utils'
import CalendarAgenda from './CalendarAgenda.vue'

// #153 FG1 (G4, decision P1): the calendar's lessons name the teacher beside the room
describe('CalendarAgenda', () => {
  const lesson = (extra) => ({ id: 1, startTime: '08:00', endTime: '08:50', subject: 'POS', className: '4AHIF', room: 'EDV 3', teacher: null, ...extra })
  const mountWith = (lessons) => mount(CalendarAgenda, {
    props: { date: new Date(2026, 10, 17), dateKey: '2026-11-17', events: [], lessons },
  })

  it('shows the room and the teacher of a lesson', () => {
    const row = mountWith([lesson({ teacher: 'Anna Lehrerin' })]).find('.cal-agenda__lesson')
    expect(row.find('.cal-agenda__room').text()).toBe('EDV 3')
    expect(row.find('.cal-agenda__teacher').text()).toBe('Anna Lehrerin')
  })

  it('leaves the teacher out when the lesson has none', () => {
    expect(mountWith([lesson()]).find('.cal-agenda__teacher').exists()).toBe(false)
  })
})
