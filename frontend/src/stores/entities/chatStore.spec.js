import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const api = vi.hoisted(() => ({ fetchRooms: vi.fn(), fetchMessages: vi.fn(), createRoom: vi.fn(), addMember: vi.fn(), markRoomRead: vi.fn(async () => ({})) }))
vi.mock('@/api/chat', () => api)
const auth = vi.hoisted(() => ({ userId: 2 }))
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => auth }))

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

// #147 follow-up: a new group's members are added (and told) by the server
// before the room list reloads, so its header lists them at once
describe('chatStore createRoom', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    api.fetchRooms.mockResolvedValue([])
  })

  it('adds every member and waits for each before reloading the rooms', async () => {
    const order = []
    api.createRoom.mockResolvedValue({ room_id: 5 })
    api.addMember.mockImplementation(async (roomId, userId) => { await Promise.resolve(); order.push(`add ${roomId}:${userId}`) })
    api.fetchRooms.mockImplementation(async () => { order.push('rooms'); return [] })
    const store = useChatStore()

    const room = await store.createRoom({ name: 'Projekt' }, [7, 9])

    expect(room).toEqual({ room_id: 5, failedMemberIds: [] })
    expect(order.slice(-1)).toEqual(['rooms'])
    expect(order.filter((step) => step.startsWith('add')).sort()).toEqual(['add 5:7', 'add 5:9'])
  })

  // follow-up review: the room exists; a member who fails doesn't undo it
  it('keeps the group when a member fails and names who is missing', async () => {
    api.createRoom.mockResolvedValue({ room_id: 5 })
    api.addMember.mockImplementation(async (roomId, userId) => { if (userId === 9) throw new Error('404') })
    const store = useChatStore()

    const room = await store.createRoom({ name: 'Projekt' }, [7, 9, 12])

    expect(room.failedMemberIds).toEqual([9])
    expect(api.fetchRooms).toHaveBeenCalled()
  })
})

// #160 RT2: the badges from the server, and the reads (READ_TRACKING_GOALS.md P4)
describe('chatStore read tracking', () => {
  const rooms = () => [
    { room_id: 1, unread_count: 0, chat_room_users: [{ user_id: 2 }, { user_id: 7, last_read_message_id: 4 }] },
    { room_id: 2, unread_count: 3, chat_room_users: [{ user_id: 2 }] },
    { room_id: 3, unread_count: 1, chat_room_users: [{ user_id: 2 }] },
  ]
  const message = (id, roomId = 1, userId = 7) => ({ message_id: id, room_id: roomId, user_id: userId, message: `m${id}` })
  let visibility
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.useFakeTimers()
    vi.clearAllMocks()
    visibility = 'visible'
    auth.userId = 2
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility)
    api.fetchRooms.mockResolvedValue(rooms())
    api.fetchMessages.mockResolvedValue([message(5), message(6)])
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('takes the badges from the server, also after a reload', async () => {
    const store = useChatStore()
    await store.getRooms()
    expect(store.unreadByRoom).toEqual({ 2: 3, 3: 1 })
  })

  it('shows no badge for the open room when the list reloads', async () => {
    const store = useChatStore()
    await store.getRooms()
    await store.selectRoom(2)
    await store.getRooms()
    expect(store.unreadByRoom).toEqual({ 3: 1 })
  })

  it('marks a room read at once when it opens, up to its newest loaded message', async () => {
    const store = useChatStore()
    await store.getRooms()
    await store.selectRoom(2)
    expect(api.markRoomRead).toHaveBeenCalledTimes(1)
    expect(api.markRoomRead).toHaveBeenCalledWith(2, 6)
  })

  it('marks new messages in the open room read at most every 3 seconds, the last one always', async () => {
    const store = useChatStore()
    await store.getRooms()
    await store.selectRoom(1)
    api.markRoomRead.mockClear()

    store.addIncomingMessage(message(7))
    store.addIncomingMessage(message(8))
    expect(api.markRoomRead).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(3000)
    expect(api.markRoomRead).toHaveBeenCalledTimes(1)
    expect(api.markRoomRead).toHaveBeenCalledWith(1, 8)

    await vi.advanceTimersByTimeAsync(3000)
    store.addIncomingMessage(message(9))
    expect(api.markRoomRead).toHaveBeenCalledTimes(2)
    expect(api.markRoomRead).toHaveBeenLastCalledWith(1, 9)
  })

  it("doesn't mark the own messages or another room's", async () => {
    const store = useChatStore()
    await store.getRooms()
    await store.selectRoom(1)
    api.markRoomRead.mockClear()

    store.addIncomingMessage(message(7, 1, 2))
    store.addIncomingMessage(message(8, 3))
    await vi.advanceTimersByTimeAsync(5000)
    expect(api.markRoomRead).not.toHaveBeenCalled()
    expect(store.unreadByRoom).toEqual({ 2: 3, 3: 2 })
  })

  it('waits while the tab is hidden and reads when it is shown again', async () => {
    const store = useChatStore()
    await store.getRooms()
    await store.selectRoom(1)
    api.markRoomRead.mockClear()

    visibility = 'hidden'
    store.addIncomingMessage(message(7))
    await vi.advanceTimersByTimeAsync(5000)
    expect(api.markRoomRead).not.toHaveBeenCalled()

    visibility = 'visible'
    store.readOpenRoom()
    expect(api.markRoomRead).toHaveBeenCalledWith(1, 7)
  })

  it('reads nothing without an open room', async () => {
    const store = useChatStore()
    await store.getRooms()
    store.readOpenRoom()
    expect(api.markRoomRead).not.toHaveBeenCalled()
  })

  it("keeps going when a read fails; the next one catches up", async () => {
    const store = useChatStore()
    await store.getRooms()
    api.markRoomRead.mockRejectedValueOnce(new Error('offline'))
    await expect(store.selectRoom(1)).resolves.toBeUndefined()
    expect(store.activeRoomId).toBe(1)
  })

  it("moves a member's read marker on room:read, never backwards", async () => {
    const store = useChatStore()
    await store.getRooms()
    const other = () => store.rooms[0].chat_room_users[1]

    store.applyRead({ roomId: 1, userId: 7, messageId: 6 })
    expect(other().last_read_message_id).toBe(6)
    store.applyRead({ roomId: 1, userId: 7, messageId: 5 })
    expect(other().last_read_message_id).toBe(6)
    store.applyRead({ roomId: 9, userId: 7, messageId: 8 })
    expect(other().last_read_message_id).toBe(6)
  })

  // RT2 review
  describe('after the review', () => {
    it('sends a delayed read only up to what was shown, and at once when the room is left', async () => {
      const store = useChatStore()
      await store.getRooms()
      await store.selectRoom(1)
      api.markRoomRead.mockClear()

      store.addIncomingMessage(message(7))
      await store.selectRoom(3)
      expect(api.markRoomRead).toHaveBeenCalledWith(1, 7)

      store.addIncomingMessage(message(8))
      await vi.advanceTimersByTimeAsync(5000)
      expect(api.markRoomRead).not.toHaveBeenCalledWith(1, 8)
      expect(store.unreadByRoom[1]).toBe(1)
    })

    it('keeps no badge for a room whose read is still on its way', async () => {
      const store = useChatStore()
      await store.getRooms()
      api.markRoomRead.mockImplementationOnce(() => new Promise(() => {}))
      await store.selectRoom(2)
      store.closeRoom()
      await store.getRooms()
      expect(store.unreadByRoom).toEqual({ 3: 1 })
    })

    it('keeps the socket messages that arrive while the list loads', async () => {
      const store = useChatStore()
      let answer
      api.fetchRooms.mockImplementationOnce(() => new Promise((resolve) => { answer = resolve }))
      const loading = store.getRooms()
      store.addIncomingMessage(message(20, 3))
      answer(rooms().map((room) => ({ ...room, unread_count: 0 })))
      await loading
      expect(store.unreadByRoom).toEqual({ 3: 1 })
    })

    it('opens a room in a hidden tab without reading it', async () => {
      const store = useChatStore()
      await store.getRooms()
      visibility = 'hidden'
      await store.selectRoom(2)
      expect(api.markRoomRead).not.toHaveBeenCalled()
    })

    it('reads nothing while no message is loaded', async () => {
      const store = useChatStore()
      await store.getRooms()
      api.fetchMessages.mockResolvedValue([])
      await store.selectRoom(2)
      expect(api.markRoomRead).not.toHaveBeenCalled()
    })

    it('clears the badge when the user read the room in another tab', async () => {
      const store = useChatStore()
      await store.getRooms()
      store.applyRead({ roomId: 2, userId: 2, messageId: 30 })
      expect(store.unreadByRoom).toEqual({ 3: 1 })
    })

    it('sends no read after a logout', async () => {
      const store = useChatStore()
      await store.getRooms()
      await store.selectRoom(1)
      api.markRoomRead.mockClear()
      store.addIncomingMessage(message(7))
      auth.userId = null
      store.closeRoom()
      await vi.advanceTimersByTimeAsync(5000)
      expect(api.markRoomRead).not.toHaveBeenCalled()
    })
  })
})
