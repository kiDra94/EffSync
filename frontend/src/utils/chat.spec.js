import { describe, it, expect } from 'vitest'
import { roomKind, roomName, lastMessageOf, messageTime, dayLabel, timeline, attachmentId, sortRooms } from './chat'

const t = (key, params = {}) => ({
  'chat.direct': 'Direktnachricht',
  'chat.yesterday': 'gestern',
  'chat.today': 'Heute',
  'chat.yesterdayTitle': 'Gestern',
}[key] ?? `${key}${JSON.stringify(params)}`)

// #147 FE12 (frames 12-2, 11-2): the chat's rooms and timeline
describe('chat helpers', () => {
  const now = new Date(2026, 10, 19, 10, 0)
  const anna = { user_id: 2, users: { user_id: 2, firstname: 'Anna', lastname: 'Lehrerin', username: 'alehrerin' } }
  const felix = { user_id: 7, users: { user_id: 7, firstname: 'Felix', lastname: 'Fuchs', username: 'ffuchs' } }

  // GOALS.md M21: the kind from the room's data, not its member count
  it.each([
    [{ is_private: true }, 'direct'],
    [{ is_private: false }, 'group'],
    [{ is_private: false, task_id: 7 }, 'task'],
    [{ is_private: false, class_id: 1 }, 'class'],
  ])('%o is a %s room', (room, kind) => {
    expect(roomKind(room)).toBe(kind)
  })

  it('names a direct chat after the other person', () => {
    expect(roomName({ is_private: true, chat_room_users: [anna, felix] }, 2, t)).toBe('Felix Fuchs')
    expect(roomName({ name: 'Projekt Wetterstation', chat_room_users: [anna, felix] }, 2, t)).toBe('Projekt Wetterstation')
    expect(roomName({ is_private: true, chat_room_users: [anna] }, 2, t)).toBe('Direktnachricht')
  })

  // decision K10: the newest message from the room list or from the loaded ones
  it('takes the newest message from the loaded messages, else from the room list', () => {
    const room = { room_id: 3, chat_messages: [{ message_id: 1, message: 'alt', created_at: '2026-11-18T08:00:00Z' }] }
    expect(lastMessageOf(room, {}).message).toBe('alt')
    expect(lastMessageOf(room, { 3: [{ message_id: 2, message: 'neu', created_at: '2026-11-19T08:00:00Z' }] }).message).toBe('neu')
    expect(lastMessageOf({ room_id: 4 }, {})).toBeNull()
  })

  it('sorts rooms by their newest message, rooms without one last by creation', () => {
    const rooms = [
      { room_id: 1, created_at: '2026-11-01T08:00:00Z' },
      { room_id: 2, chat_messages: [{ created_at: '2026-11-18T08:00:00Z' }] },
      { room_id: 3, chat_messages: [{ created_at: '2026-11-19T08:00:00Z' }] },
      { room_id: 4, created_at: '2026-11-05T08:00:00Z' },
    ]
    expect(sortRooms(rooms, {}).map((r) => r.room_id)).toEqual([3, 2, 4, 1])
  })

  it('writes the time of a message as the list shows it', () => {
    expect(messageTime(new Date(2026, 10, 19, 9, 12), now, 'de', t)).toBe('09:12')
    expect(messageTime(new Date(2026, 10, 18, 18, 40), now, 'de', t)).toBe('gestern')
    expect(messageTime(new Date(2026, 10, 16, 8, 0), now, 'de', t)).toBe('Mo')
    expect(messageTime(new Date(2026, 9, 2, 8, 0), now, 'de', t)).toBe('02.10.')
    expect(messageTime(new Date(2026, 9, 2, 8, 0), now, 'en', t)).toBe('02/10')
  })

  it('labels the days between messages', () => {
    expect(dayLabel(new Date(2026, 10, 19, 7, 0), now, 'de', t)).toBe('Heute')
    expect(dayLabel(new Date(2026, 10, 18, 7, 0), now, 'de', t)).toBe('Gestern')
    expect(dayLabel(new Date(2026, 10, 16, 7, 0), now, 'de', t)).toBe('Montag, 16. November')
  })

  it('puts day separators between messages and names each author once per run', () => {
    const msg = (id, user, at) => ({ message_id: id, user_id: user, message: `m${id}`, created_at: at.toISOString(), users: user === 7 ? felix.users : anna.users })
    const items = timeline([
      msg(1, 7, new Date(2026, 10, 18, 18, 40)),
      msg(2, 7, new Date(2026, 10, 18, 18, 42)),
      msg(3, 2, new Date(2026, 10, 19, 7, 55)),
      msg(4, 7, new Date(2026, 10, 19, 8, 30)),
    ], 2, now, 'de', t)
    expect(items.map((i) => (i.type === 'day' ? i.label : `${i.message.message_id}${i.own ? 'o' : ''}${i.first ? '*' : ''}${i.last ? '$' : ''}`)))
      .toEqual(['Gestern', '1*', '2$', 'Heute', '3o*$', '4*$'])
  })

  // decision K12: an attachment is a document named "document:<id>"
  it('reads the attached document', () => {
    expect(attachmentId('document:12')).toBe(12)
    expect(attachmentId(null)).toBeNull()
    expect(attachmentId('uploads/x.pdf')).toBeNull()
  })
})
