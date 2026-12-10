import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const api = vi.hoisted(() => ({
  fetchNotificationPage: vi.fn(),
  fetchUnreadCount: vi.fn(),
  markNotificationAsRead: vi.fn(),
  markAllNotificationsAsRead: vi.fn(),
  deleteNotification: vi.fn(),
}))
vi.mock('@/api/notification', () => api)
// a socket that keeps its handlers, so a test can fire an event
const socket = vi.hoisted(() => {
  const handlers = {}
  const s = { handlers, off: vi.fn(() => s), on: vi.fn((event, handler) => { handlers[event] = handler; return s }) }
  return s
})
vi.mock('socket.io-client', () => ({ io: vi.fn(() => socket) }))
vi.mock('@/api/socketAuth', () => ({ socketAuth: vi.fn(), reconnectWithFreshToken: vi.fn() }))

import { useNotificationStore } from './notificationStore'

// M37: the API pages the notifications; the store holds the newest page and
// counts the unread ones beyond it from the server
describe('notificationStore', () => {
  const page = [
    { notification_id: 3, is_read: false },
    { notification_id: 2, is_read: false },
    { notification_id: 1, is_read: true },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    api.fetchNotificationPage.mockResolvedValue({
      notifications: page.map((n) => ({ ...n })),
      meta: { page: 1, totalPages: 1 },
    })
    // 2 unread on the page, 5 more on older pages
    api.fetchUnreadCount.mockResolvedValue(7)
    api.markNotificationAsRead.mockResolvedValue({})
    api.markAllNotificationsAsRead.mockResolvedValue({})
  })

  it('loads the newest page and counts the unread ones on older pages too', async () => {
    const store = useNotificationStore()

    await store.fetchNotifications()

    expect(store.notifications).toHaveLength(3)
    expect(store.unreadNotifications).toHaveLength(2)
    expect(store.unreadCount).toBe(7)
  })

  it('counts one less after marking one as read', async () => {
    const store = useNotificationStore()
    await store.fetchNotifications()

    await store.markAsRead(3)

    expect(api.markNotificationAsRead).toHaveBeenCalledWith(3)
    expect(store.unreadCount).toBe(6)
  })

  it('marks all as read on the server, older pages included', async () => {
    const store = useNotificationStore()
    await store.fetchNotifications()

    await store.markAllAsRead()

    expect(api.markAllNotificationsAsRead).toHaveBeenCalledTimes(1)
    expect(api.markNotificationAsRead).not.toHaveBeenCalled()
    expect(store.unreadCount).toBe(0)
    expect(store.notifications.every((n) => n.is_read)).toBe(true)
  })

  it('reloads when marking all as read fails', async () => {
    const store = useNotificationStore()
    await store.fetchNotifications()
    api.markAllNotificationsAsRead.mockRejectedValue(new Error('offline'))
    vi.spyOn(console, 'error').mockImplementation(() => undefined)

    await store.markAllAsRead()

    expect(api.fetchNotificationPage).toHaveBeenCalledTimes(2)
    expect(store.unreadCount).toBe(7)
  })

  // review M37: the older pages stay reachable
  it('loads the next page on demand, without duplicates', async () => {
    api.fetchNotificationPage
      .mockResolvedValueOnce({
        notifications: page.map((n) => ({ ...n })),
        meta: { page: 1, totalPages: 2 },
      })
      .mockResolvedValueOnce({
        // one arrived meanwhile and pushed notification 1 onto page 2
        notifications: [{ notification_id: 1, is_read: true }, { notification_id: 0, is_read: false }],
        meta: { page: 2, totalPages: 2 },
      })
    const store = useNotificationStore()
    await store.fetchNotifications()
    expect(store.hasMore).toBe(true)

    await store.loadMore()

    expect(api.fetchNotificationPage).toHaveBeenLastCalledWith(2)
    expect(store.notifications.map((n) => n.notification_id)).toEqual([3, 2, 1, 0])
    expect(store.hasMore).toBe(false)
    // notification 0 moved from the older pages into the list: still 7
    expect(store.unreadCount).toBe(7)
  })

  it('still loads the page when the unread count fails', async () => {
    api.fetchUnreadCount.mockRejectedValue(new Error('offline'))
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const store = useNotificationStore()

    await store.fetchNotifications()

    expect(store.notifications).toHaveLength(3)
    expect(store.unreadCount).toBe(2)
  })

  // #147 FE16: a failed delete or read says so instead of failing silently
  it('keeps the notification and says so when deleting fails', async () => {
    const store = useNotificationStore()
    await store.fetchNotifications()
    api.deleteNotification.mockRejectedValueOnce(new Error('offline'))

    await store.deleteNotification(3)

    expect(store.notifications).toHaveLength(3)
    expect(store.actionError).toBe('notifications.deleteError')
    api.deleteNotification.mockResolvedValue({})
    await store.deleteNotification(3)
    expect(store.actionError).toBe('')
    expect(store.notifications).toHaveLength(2)
  })

  // #160 (manual check): reading a chat room reads its chat notifications on
  // the server, which names them and the new total; the bell and the
  // sidebar's chat badge follow
  it('marks the notifications the server read and takes its unread total', async () => {
    const store = useNotificationStore()
    await store.fetchNotifications()
    store.initSocketListeners()

    socket.handlers['notifications:read']({ notificationIds: [3, 40, 41], unreadCount: 4 })

    expect(store.notifications.find((n) => n.notification_id === 3).is_read).toBe(true)
    expect(store.unreadNotifications).toHaveLength(1)
    expect(store.unreadCount).toBe(4)
  })

  // review: a page that was asked for before the read would undo it
  it('loads again when the server read some while a page was loading', async () => {
    const store = useNotificationStore()
    store.initSocketListeners()
    let answer
    api.fetchNotificationPage.mockImplementationOnce(() => new Promise((resolve) => { answer = resolve }))
    const loading = store.fetchNotifications()

    socket.handlers['notifications:read']({ notificationIds: [3], unreadCount: 6 })
    answer({ notifications: page.map((n) => ({ ...n })), meta: { page: 1, totalPages: 1 } })
    await loading
    await vi.waitFor(() => expect(api.fetchNotificationPage).toHaveBeenCalledTimes(2))
  })

  // #147 FE16: the toast decides when it goes (it pauses under the pointer)
  it('shows a toast for a deadline and keeps it until it is closed', async () => {
    vi.useFakeTimers()
    const store = useNotificationStore()
    store.initSocketListeners()
    socket.handlers['notification:new']({ notification_id: 9, type: 'task_deadline', text: 'Bald fällig', is_read: false })

    expect(store.activeToasts).toHaveLength(1)
    vi.advanceTimersByTime(10000)
    expect(store.activeToasts).toHaveLength(1)
    store.removeToast(store.activeToasts[0].toastId)
    expect(store.activeToasts).toHaveLength(0)
    vi.useRealTimers()
  })

  it('names a locked task in the UI language', async () => {
    const store = useNotificationStore()
    store.initSocketListeners()
    socket.handlers['task:locked']({ taskTitle: 'Referat' })

    expect(store.notifications[0]).toMatchObject({ type: 'task_locked', textKey: 'toast.locked', params: { title: 'Referat' } })
    expect(store.notifications[0].text).not.toMatch(/🔒/)
    store.removeToast(store.activeToasts[0].toastId)

    // it lives here only: reading and deleting it don't ask the server
    await store.markAsRead(store.notifications[0].notification_id)
    await store.deleteNotification(store.notifications[0].notification_id)
    expect(api.markNotificationAsRead).not.toHaveBeenCalled()
    expect(api.deleteNotification).not.toHaveBeenCalled()
    expect(store.notifications).toHaveLength(0)
    expect(store.actionError).toBe('')
  })
})
