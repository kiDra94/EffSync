import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { reactive } from 'vue'

const router = vi.hoisted(() => ({ push: vi.fn() }))
vi.mock('vue-router', () => ({ useRouter: () => router }))

const store = reactive({
  notifications: [],
  get sortedNotifications() { return this.notifications },
  get unreadCount() { return this.notifications.filter((n) => !n.is_read).length },
  hasMore: false,
  isLoading: false,
  actionError: '',
  loadMore: vi.fn(),
  markAsRead: vi.fn(),
  markAllAsRead: vi.fn(),
  deleteNotification: vi.fn(),
  deleteNotifications: vi.fn(),
})
vi.mock('@/stores/notificationStore', () => ({ useNotificationStore: () => store }))

import NotificationsList from './NotificationsList.vue'

const ago = (minutes) => new Date(Date.now() - minutes * 60000).toISOString()
const LIST = () => [
  { notification_id: 1, type: 'task_assigned', text: 'Dir wurde "Referat" zugewiesen', is_read: false, created_at: ago(5) },
  { notification_id: 2, type: 'task_overdue', text: '"Mathe" ist überfällig', is_read: false, created_at: ago(90) },
  { notification_id: 3, type: 'document_graded', text: 'Deine Abgabe wurde bewertet', is_read: true, created_at: ago(600) },
  { notification_id: 4, type: 'info', text: 'Wartung am Freitag', is_read: true, created_at: ago(3000) },
]
const rows = (wrapper) => wrapper.findAll('.notification-row')
const filter = (wrapper, label) => wrapper.findAll('.notifications__filters button').find((b) => b.text().startsWith(label))
const button = (wrapper, text) => wrapper.findAll('button').find((b) => b.text().includes(text))

// FA-42/FA-43 (T44, T45), review M37 and #147 FE16: the full list on the
// profile, grouped by the backend's types, with reading, deleting and paging
describe('NotificationsList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    store.notifications = LIST()
    store.hasMore = false
    store.isLoading = false
    store.actionError = ''
  })

  it('lists the notifications, the unread ones marked, with the time', () => {
    const wrapper = mount(NotificationsList)
    expect(rows(wrapper)).toHaveLength(4)
    expect(wrapper.findAll('.notification-row.unread')).toHaveLength(2)
    expect(rows(wrapper)[0].text()).toContain('Dir wurde "Referat" zugewiesen')
    expect(rows(wrapper)[0].text()).toContain('vor 5 Minuten')
  })

  it('filters by the groups the backend sends and by unread', async () => {
    const wrapper = mount(NotificationsList)
    expect(filter(wrapper, 'Fristen').text()).toContain('1')

    await filter(wrapper, 'Fristen').trigger('click')
    expect(filter(wrapper, 'Fristen').attributes('aria-pressed')).toBe('true')
    expect(rows(wrapper)).toHaveLength(1)
    expect(rows(wrapper)[0].text()).toContain('überfällig')

    await filter(wrapper, 'Dokumente').trigger('click')
    expect(rows(wrapper)[0].text()).toContain('bewertet')

    await filter(wrapper, 'Ungelesen').trigger('click')
    expect(rows(wrapper)).toHaveLength(2)
  })

  it('marks a notification as read and opens what it is about', async () => {
    const wrapper = mount(NotificationsList)
    await rows(wrapper)[1].find('.notification-row__open').trigger('click')
    await flushPromises()

    expect(store.markAsRead).toHaveBeenCalledWith(2)
    expect(router.push).toHaveBeenCalledWith({ name: 'TaskList' })
  })

  it('only marks a notification about nothing in particular as read', async () => {
    const wrapper = mount(NotificationsList)
    await rows(wrapper)[3].find('.notification-row__open').trigger('click')
    await flushPromises()

    expect(store.markAsRead).toHaveBeenCalledWith(4)
    expect(router.push).not.toHaveBeenCalled()
  })

  it('marks all as read, offered only with unread ones', async () => {
    const wrapper = mount(NotificationsList)
    await button(wrapper, 'Alle als gelesen markieren').trigger('click')
    expect(store.markAllAsRead).toHaveBeenCalled()

    store.notifications = LIST().map((n) => ({ ...n, is_read: true }))
    await flushPromises()
    expect(button(wrapper, 'Alle als gelesen markieren')).toBeUndefined()
  })

  it('deletes one, named after its text', async () => {
    const wrapper = mount(NotificationsList)
    const remove = rows(wrapper)[2].find('.notification-row__delete')
    expect(remove.attributes('aria-label')).toBe('Löschen: Deine Abgabe wurde bewertet')
    await remove.trigger('click')
    expect(store.deleteNotification).toHaveBeenCalledWith(3)
  })

  it('selects several and deletes them together', async () => {
    const wrapper = mount(NotificationsList)
    await rows(wrapper)[0].find('input[type="checkbox"]').setValue(true)
    await rows(wrapper)[3].find('input[type="checkbox"]').setValue(true)
    await button(wrapper, '2 löschen').trigger('click')
    await flushPromises()

    expect(store.deleteNotifications).toHaveBeenCalledWith([1, 4])
    expect(button(wrapper, 'löschen')).toBeUndefined()
  })

  it('selects all shown ones with one box', async () => {
    const wrapper = mount(NotificationsList)
    await filter(wrapper, 'Ungelesen').trigger('click')
    await wrapper.find('[data-test="select-all"]').setValue(true)
    await button(wrapper, '2 löschen').trigger('click')
    expect(store.deleteNotifications).toHaveBeenCalledWith([1, 2])
  })

  it('says what belongs here when there are none, and when a filter finds none', async () => {
    store.notifications = []
    const wrapper = mount(NotificationsList)
    expect(wrapper.find('.ui-empty').text()).toContain('Keine Benachrichtigungen')

    store.notifications = [LIST()[3]]
    await flushPromises()
    await filter(wrapper, 'Chat').trigger('click')
    expect(wrapper.find('.ui-empty').text()).toContain('Nichts in diesem Bereich')
  })

  it("shows the store's error", () => {
    store.actionError = 'notifications.deleteError'
    const wrapper = mount(NotificationsList)
    expect(wrapper.find('[role="alert"]').text()).toBe('Die Benachrichtigung konnte nicht gelöscht werden.')
  })

  it('offers the older notifications while there are more', async () => {
    store.hasMore = true
    const wrapper = mount(NotificationsList)
    await button(wrapper, 'Ältere laden').trigger('click')
    expect(store.loadMore).toHaveBeenCalled()

    store.isLoading = true
    await flushPromises()
    expect(button(wrapper, 'Lädt').attributes('disabled')).toBeDefined()
  })

  it('hides the button on the last page', () => {
    const wrapper = mount(NotificationsList)
    expect(button(wrapper, 'Ältere laden')).toBeUndefined()
  })
})
