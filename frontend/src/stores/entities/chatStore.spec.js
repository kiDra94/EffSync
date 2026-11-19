import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const api = vi.hoisted(() => ({ fetchRooms: vi.fn(), fetchMessages: vi.fn() }))
vi.mock('@/api/chat', () => api)
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => ({ userId: 2 }) }))

import { useChatStore } from './chatStore'

// #147 FE12 (decision K11): unread messages counted in this session
describe('chatStore unread', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    api.fetchRooms.mockResolvedValue([{ room_id: 1, chat_room_users: [{ user_id: 2 }] }, { room_id: 2, chat_room_users: [{ user_id: 2 }] }])
    api.fetchMessages.mockResolvedValue([])
  })

  it("counts others' messages for a room that isn't open and clears them on opening", async () => {
    const store = useChatStore()
    await store.getRooms()
    await store.selectRoom(1)
    store.addIncomingMessage({ message_id: 9, room_id: 2, user_id: 7, message: 'Hallo' })
    store.addIncomingMessage({ message_id: 10, room_id: 2, user_id: 7, message: 'Noch da?' })
    store.addIncomingMessage({ message_id: 11, room_id: 1, user_id: 7, message: 'offen' })
    store.addIncomingMessage({ message_id: 12, room_id: 2, user_id: 2, message: 'eigene' })
    expect(store.unreadByRoom).toEqual({ 2: 2 })

    await store.selectRoom(2)
    expect(store.unreadByRoom).toEqual({})
  })

  it('keeps no room open after leaving it', async () => {
    const store = useChatStore()
    await store.getRooms()
    await store.selectRoom(1)
    store.closeRoom()
    expect(store.activeRoomId).toBeNull()
    store.addIncomingMessage({ message_id: 9, room_id: 1, user_id: 7, message: 'Hallo' })
    expect(store.unreadByRoom).toEqual({ 1: 1 })
  })

  // FE12 review: a deleted newest message leaves the room's preview
  it('shows the message before a deleted newest one in the room list', async () => {
    const store = useChatStore()
    await store.getRooms()
    store.addIncomingMessage({ message_id: 9, room_id: 2, user_id: 7, message: 'erste', created_at: '2026-11-19T08:00:00Z' })
    store.addIncomingMessage({ message_id: 10, room_id: 2, user_id: 7, message: 'zweite', created_at: '2026-11-19T08:01:00Z' })
    store.removeMessageFromStore(10)
    expect(store.rooms.find((r) => r.room_id === 2).chat_messages).toEqual([expect.objectContaining({ message_id: 9 })])
  })
})
