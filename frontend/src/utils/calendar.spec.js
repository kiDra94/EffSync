import { describe, it, expect } from 'vitest'
import { calendarEvent, monthCells, myLessons, weekdayNames, calendarTitle, lessonsOn } from './calendar'

// #147 FE11: the calendar's chips, grid, lessons and titles (frames 10-2, 13-2)
describe('calendar helpers', () => {
  const now = new Date(2026, 10, 17, 10, 0)

  describe('calendarEvent', () => {
    // the creator is user 5, who may move the deadline (#174 SR5)
    const task = (extra) => ({ task_id: 4, title: 'Referat', deadline: new Date(2026, 10, 20, 9, 30).toISOString(), status: 'TODO', priority_id: 3, created_by: 5, ...extra })

    it('colours an open task by its priority, with its local date and time', () => {
      expect(calendarEvent(task(), now, 5)).toMatchObject({
        id: 4, title: 'Referat', dateKey: '2026-11-20', time: '09:30', tone: 'prio-high', icon: 'flag', draggable: true,
      })
    })

    // decision K6: completed tasks show, green with a check, and stay put
    it('marks done, overdue and in-review tasks by their state', () => {
      expect(calendarEvent(task({ status: 'COMPLETED' }), now, 5)).toMatchObject({ tone: 'done', icon: 'done', draggable: false })
      const overdue = task({ deadline: new Date(2026, 10, 13, 12, 0).toISOString() })
      expect(calendarEvent(overdue, now, 5)).toMatchObject({ tone: 'overdue', icon: 'overdue', draggable: true })
      expect(calendarEvent(task({ status: 'IN_REVIEW' }), now)).toMatchObject({ tone: 'review', icon: 'review' })
    })

    // FE11 review: a locked task can't be dragged; a graded submission only by its creator
    it('keeps locked tasks in place, except a graded submission for its creator', () => {
      expect(calendarEvent(task({ is_locked: true }), now, 5).draggable).toBe(false)
      const graded = task({ is_student_submission_locked: true, created_by: 5 })
      expect(calendarEvent(graded, now, 7).draggable).toBe(false)
      expect(calendarEvent(graded, now, '5').draggable).toBe(true)
    })

    // #174 SR5 (decision S1): moving the deadline is the creator's or an admin's
    it('lets only the creator or an admin move a task to another day', () => {
      const shared = task({ created_by: 5, assigned_to: 6, task_members: [{ user_id: 7, flags: 6 }] })
      expect(calendarEvent(shared, now, 5, 'student').draggable).toBe(true)
      expect(calendarEvent(shared, now, 9, 'admin').draggable).toBe(true)
      expect(calendarEvent(shared, now, 6, 'student').draggable).toBe(false)
      expect(calendarEvent(shared, now, 7, 'student').draggable).toBe(false)
      expect(calendarEvent(shared, now, 8, 'teacher').draggable).toBe(false)
    })

    it('leaves out the time of a deadline at midnight', () => {
      expect(calendarEvent(task({ deadline: new Date(2026, 10, 20).toISOString() }), now).time).toBe('')
    })
  })

  it('builds six weeks from the Monday before the first, with the days around the month', () => {
    const cells = monthCells(new Date(2026, 10, 5), now)
    expect(cells).toHaveLength(42)
    expect(cells[0]).toMatchObject({ dateKey: '2026-10-26', day: 26, outside: true, weekend: false })
    expect(cells[6]).toMatchObject({ dateKey: '2026-11-01', day: 1, outside: false, weekend: true })
    expect(cells.find((c) => c.today).dateKey).toBe('2026-11-17')
    expect(cells[41]).toMatchObject({ dateKey: '2026-12-06', outside: true })
  })

  // decision K7: the user's own lessons (GET /lesson-slots/mine) with their names
  it('reads the own lessons, Monday as the first column, sorted by start', () => {
    const lessons = myLessons([
      { slot_id: 2, day_of_week: 2, start_time: '1970-01-01T10:00:00.000Z', end_time: '1970-01-01T10:50:00.000Z', subject_name: 'SYP', class_name: '5AHIF', room_name: 'R12' },
      { slot_id: 1, day_of_week: 2, start_time: '1970-01-01T08:55:00.000Z', end_time: '1970-01-01T09:45:00.000Z', subject_name: 'POS', class_name: '4AHIF', room_name: null },
      { slot_id: 3, day_of_week: 9, start_time: null, end_time: null },
    ])
    expect(lessons).toEqual([
      { id: 1, dayOfWeek: 1, startTime: '08:55', endTime: '09:45', subject: 'POS', className: '4AHIF', room: null, teacher: null },
      { id: 2, dayOfWeek: 1, startTime: '10:00', endTime: '10:50', subject: 'SYP', className: '5AHIF', room: 'R12', teacher: null },
    ])
    expect(lessonsOn(lessons, new Date(2026, 10, 17)).map((l) => l.id)).toEqual([1, 2])
    expect(lessonsOn(lessons, new Date(2026, 10, 18))).toEqual([])
  })

  // #153 FG1 (G4, decision P1): the teacher, except on a teacher's own lessons
  it("names a lesson's teacher, but not the signed-in teacher on their own", () => {
    const slot = (id, teacher_id, teacher_name) => ({
      slot_id: id, day_of_week: 1, start_time: '1970-01-01T08:00:00.000Z', end_time: '1970-01-01T08:50:00.000Z', teacher_id, teacher_name,
    })
    const slots = [slot(1, 2, 'Anna Lehrerin'), slot(2, 3, 'Peter Schmidt'), slot(3, null, null)]
    expect(myLessons(slots).map((l) => l.teacher)).toEqual(['Anna Lehrerin', 'Peter Schmidt', null])
    expect(myLessons(slots, 2).map((l) => l.teacher)).toEqual([null, 'Peter Schmidt', null])
  })

  it('names the weekdays from Monday in the UI language', () => {
    expect(weekdayNames('de')).toEqual(['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'])
    expect(weekdayNames('en')).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])
  })

  it('titles each view in the UI language', () => {
    const date = new Date(2026, 10, 17)
    expect(calendarTitle('month', date, 'de')).toBe('November 2026')
    expect(calendarTitle('month', new Date(2027, 0, 4), 'de')).toBe('Jänner 2027')
    expect(calendarTitle('year', date, 'de')).toBe('2026')
    expect(calendarTitle('week', date, 'de')).toBe('16.–22. November 2026')
    expect(calendarTitle('day', date, 'de')).toBe('Dienstag, 17. November 2026')
    expect(calendarTitle('day', date, 'en')).toBe('Tuesday, 17 November 2026')
  })
})
