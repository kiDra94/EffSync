import { mount } from '@vue/test-utils'
import DeadlineBox from './DeadlineBox.vue'

// #147 FE9 (frame 6-2, P3): how much time is left, and the date
describe('DeadlineBox', () => {
  const now = new Date(2026, 10, 17, 14, 59)

  it('says how much time is left and when it is due', () => {
    const box = mount(DeadlineBox, { props: { deadline: new Date(2026, 10, 18, 23, 59).toISOString(), now } })
    expect(box.find('.deadline__left').text()).toBe('Noch 1 Tag, 9 Std.')
    expect(box.find('.deadline__date').text()).toBe('Abgabe Mi, 18.11.2026, 23:59')
    expect(box.classes()).toContain('deadline--soon')
  })

  it('says since when a task is overdue', () => {
    const box = mount(DeadlineBox, { props: { deadline: new Date(2026, 10, 15, 14, 59).toISOString(), now } })
    expect(box.find('.deadline__left').text()).toBe('Überfällig seit 2 Tagen')
    expect(box.classes()).toContain('deadline--overdue')
  })

  // the same count as the card's due chip (calendar days)
  it('counts the overdue days as the due chip does', () => {
    const box = mount(DeadlineBox, { props: { deadline: new Date(2026, 1, 15, 23, 59).toISOString(), now: new Date(2026, 10, 18, 16, 0) } })
    expect(box.find('.deadline__left').text()).toBe('Überfällig seit 276 Tagen')
  })

  // FE9 review: the chip's day boundaries (calendar days), the frame's yellow until overdue
  it('is yellow exactly where the due chip warns', () => {
    const inSeven = mount(DeadlineBox, { props: { deadline: new Date(2026, 10, 24, 23, 0).toISOString(), now } })
    expect(inSeven.classes()).toContain('deadline--soon')
    const inEight = mount(DeadlineBox, { props: { deadline: new Date(2026, 10, 25, 8, 0).toISOString(), now } })
    expect(inEight.classes()).toContain('deadline--calm')
  })

  it('stays calm with plenty of time, and says when there is no deadline', () => {
    expect(mount(DeadlineBox, { props: { deadline: new Date(2026, 11, 20).toISOString(), now } }).classes()).toContain('deadline--calm')
    const none = mount(DeadlineBox, { props: { deadline: null, now } })
    expect(none.text()).toBe('Kein Termin')
    expect(none.classes()).toContain('deadline--none')
  })

  it('shows a done task as done', () => {
    const done = mount(DeadlineBox, { props: { deadline: new Date(2026, 10, 15).toISOString(), done: true, now } })
    expect(done.find('.deadline__left').text()).toBe('Erledigt')
    expect(done.classes()).toContain('deadline--done')
  })
})
