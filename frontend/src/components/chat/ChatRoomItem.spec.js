import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ChatRoomItem from './ChatRoomItem.vue'

// GOALS.md M21: the room's kind from is_private, task_id and class_id;
// #147 FE12 (frame 12-2): name, the newest message with its author and time, unread
describe('ChatRoomItem', () => {
  const now = new Date(2026, 10, 19, 10, 0)
  const felix = { user_id: 7, users: { user_id: 7, firstname: 'Felix', lastname: 'Fuchs', username: 'ffuchs' } }
  const anna = { user_id: 2, users: { user_id: 2, firstname: 'Anna', lastname: 'Lehrerin', username: 'alehrerin' } }
  const mountIt = (room, props = {}) => mount(ChatRoomItem, {
    props: { room: { room_id: 1, chat_room_users: [anna, felix], ...room }, userId: 2, now, ...props },
  })

  it.each([
    [{ is_private: true }, 'Direkt'],
    [{ is_private: false, name: 'R' }, 'Gruppe'],
    [{ is_private: false, name: 'R', task_id: 7 }, 'Aufgabe'],
    [{ is_private: false, name: 'R', class_id: 1 }, 'Klasse'],
  ])('%o is shown as %s', (room, kind) => {
    expect(mountIt(room).find('.room-item__kind').text()).toBe(kind)
  })

  it('shows the newest message with its author and time', () => {
    const last = { message: 'Server läuft', created_at: new Date(2026, 10, 19, 9, 12).toISOString(), user_id: 7, users: felix.users }
    const item = mountIt({ name: 'Projekt Wetterstation' }, { last })
    expect(item.find('.room-item__name').text()).toBe('Projekt Wetterstation')
    expect(item.find('.room-item__preview').text()).toBe('Felix: Server läuft')
    expect(item.find('.room-item__time').text()).toBe('09:12')
  })

  it('says "Du" for an own message and names an attachment', () => {
    const last = { message: 'plan.pdf', file_path: 'document:3', created_at: new Date(2026, 10, 18, 9, 0).toISOString(), user_id: 2, users: anna.users }
    const item = mountIt({ is_private: true }, { last })
    expect(item.find('.room-item__name').text()).toBe('Felix Fuchs')
    expect(item.find('.room-item__preview').text()).toBe('Du: Datei plan.pdf')
    expect(item.find('.room-item__time').text()).toBe('gestern')
  })

  // decision K11: unread in this session, with the count read out
  it('marks unread messages and selects the room', async () => {
    const item = mountIt({ name: 'R' }, { unread: 2, active: true })
    expect(item.find('.room-item__badge').text()).toContain('2')
    expect(item.find('.room-item__badge').text()).toContain('2 ungelesen')
    expect(item.find('button').classes()).toContain('is-unread')
    expect(item.find('button').attributes('aria-current')).toBe('true')
    await item.find('button').trigger('click')
    expect(item.emitted('select')).toHaveLength(1)
  })
})
