import { describe, it, expect } from 'vitest'
import { notificationCategory, notificationRoute, notificationText, notificationTime } from './notifications'

// #147 FE16: the notification list and the bell group and open notifications
// by the types the backend sends
describe('notifications', () => {
  it('groups the backend types', () => {
    expect(notificationCategory('task_deadline')).toBe('deadlines')
    expect(notificationCategory('task_overdue')).toBe('deadlines')
    expect(notificationCategory('task_assigned')).toBe('tasks')
    expect(notificationCategory('task_status_changed')).toBe('tasks')
    expect(notificationCategory('task_locked')).toBe('tasks')
    expect(notificationCategory('mention')).toBe('tasks')
    expect(notificationCategory('document_uploaded')).toBe('documents')
    expect(notificationCategory('document_graded')).toBe('documents')
    expect(notificationCategory('chat_message')).toBe('chat')
    expect(notificationCategory('info')).toBe('other')
    expect(notificationCategory(undefined)).toBe('other')
  })

  it('opens the area a notification is about', () => {
    expect(notificationRoute({ type: 'task_overdue' })).toEqual({ name: 'TaskList' })
    expect(notificationRoute({ type: 'document_graded' })).toEqual({ name: 'DocumentList' })
    expect(notificationRoute({ type: 'chat_message' })).toEqual({ name: 'Chat' })
    expect(notificationRoute({ type: 'info' })).toBeNull()
  })

  it("shows the server's text, or a text made here in the UI language", () => {
    const t = (key, params) => `${key}:${params.title}`
    expect(notificationText({ text: 'Neue Note' }, t)).toBe('Neue Note')
    expect(notificationText({ text: 'Aufgabe gesperrt', textKey: 'toast.locked', params: { title: 'X' } }, t)).toBe('toast.locked:X')
  })

  it('tells the time relative to now, the date after a day', () => {
    const now = new Date('2026-11-19T12:00:00')
    expect(notificationTime('2026-11-19T11:59:40', now, 'de')).toBe('jetzt')
    expect(notificationTime('2026-11-19T11:55:00', now, 'de')).toBe('vor 5 Minuten')
    expect(notificationTime('2026-11-19T09:00:00', now, 'en')).toBe('3 hours ago')
    expect(notificationTime('2026-11-17T09:00:00', now, 'de')).toBe('17.11.2026')
    expect(notificationTime(undefined, now, 'de')).toBe('')
  })
})
