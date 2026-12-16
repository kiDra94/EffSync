import { todaysLessons } from './lessons'

// #147 FE7: the "Heute" panel; day_of_week counts Monday as 1 (the backend's DTO),
// the times are times of day without a zone (stored as UTC on 1970-01-01)
describe('todaysLessons', () => {
  const slot = (id, day, start, end, extra = {}) => ({
    slot_id: id,
    day_of_week: day,
    start_time: `1970-01-01T${start}:00.000Z`,
    end_time: `1970-01-01T${end}:00.000Z`,
    ...extra,
  })
  // Tuesday, 17 Nov 2026, 09:10 local time
  const now = new Date(2026, 10, 17, 9, 10)

  it("keeps today's lessons, sorted by start, and marks the one running now", () => {
    const lessons = todaysLessons([
      slot(3, 2, '10:00', '10:50', { subject_name: 'SYP', room_name: '1.07', class_name: '5AHIF' }),
      slot(1, 2, '08:55', '09:45', { subject_name: 'POS' }),
      slot(2, 1, '08:00', '08:50'),
      slot(4, 2, '08:00', '08:50'),
    ], now)

    expect(lessons.map((l) => l.id)).toEqual([4, 1, 3])
    expect(lessons.map((l) => l.now)).toEqual([false, true, false])
    expect(lessons[2]).toMatchObject({ start: '10:00', end: '10:50', subject: 'SYP', room: '1.07', className: '5AHIF' })
  })

  // #153 FG1 (G4): the teacher beside the room, not the signed-in teacher's own name
  it('names the teacher, except for the signed-in teacher', () => {
    const slots = [slot(1, 2, '08:00', '08:50', { teacher_id: 2, teacher_name: 'Anna Lehrerin' })]
    expect(todaysLessons(slots, now)[0].teacher).toBe('Anna Lehrerin')
    expect(todaysLessons(slots, now, 2)[0].teacher).toBeNull()
  })

  it('counts Sunday as day 7', () => {
    const sunday = new Date(2026, 10, 22, 12, 0)
    expect(todaysLessons([slot(9, 7, '08:00', '08:50')], sunday).map((l) => l.id)).toEqual([9])
  })

  it('leaves out slots without a time and gives null names where none are known', () => {
    const lessons = todaysLessons([{ slot_id: 5, day_of_week: 2 }, slot(6, 2, '11:00', '11:50')], now)
    expect(lessons.map((l) => l.id)).toEqual([6])
    expect(lessons[0]).toMatchObject({ subject: null, room: null, className: null, teacher: null })
  })
})
