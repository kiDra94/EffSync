import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { reactive } from 'vue'

const route = reactive({ params: { id: '5' }, query: {} })
const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }))
vi.mock('vue-router', () => ({ useRoute: () => route, useRouter: () => router }))
const auth = reactive({ userId: 5, userRole: 'student', isAdmin: false, userDetails: null })
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => auth }))
const notifications = reactive({ unreadCount: 0, })
vi.mock('@/stores/notificationStore', () => ({ useNotificationStore: () => notifications }))
const users = vi.hoisted(() => ({ fetchUser: vi.fn() }))
vi.mock('@/stores/entities/userStore', () => ({ useUserStore: () => users }))

import UserProfileView from './UserProfileView.vue'

const stubs = {
  AvatarEditor: { name: 'AvatarEditor', props: ['initials'], template: '<div class="avatar-editor-stub"><slot /></div>' },
  ProfileDetails: { name: 'ProfileDetails', props: ['user', 'editable'], template: '<div class="profile-details-stub" />' },
  SecurityTab: { name: 'SecurityTab', template: '<div />' },
  SessionsList: { name: 'SessionsList', template: '<div />' },
  NotificationsList: { name: 'NotificationsList', template: '<div />' },
  EmailPreferences: { name: 'EmailPreferences', template: '<div />' },
  RouterLink: { template: '<a><slot /></a>' },
}
const mountProfile = async () => {
  const wrapper = mount(UserProfileView, { global: { stubs } })
  await flushPromises()
  return wrapper
}
const tabLabels = (wrapper) => wrapper.findAll('[role="tab"]').map((tab) => tab.text())

// T47, decision Q8c (M27) and #147 FE16 (decisions K13, K14): the own profile
// with its five tabs (#165: Sitzungen); another person's profile read-only for admins only
describe('UserProfileView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    route.params.id = '5'
    route.query = {}
    auth.userId = 5
    auth.userRole = 'student'
    auth.isAdmin = false
    auth.userDetails = { user_id: 5, username: 'ffuchs', firstname: 'Felix', lastname: 'Fuchs', email: 'f@htl.at', role: 'Student' }
    notifications.unreadCount = 0
  })

  it('shows the own profile with the picture editor and five tabs', async () => {
    const wrapper = await mountProfile()

    expect(wrapper.find('h1').text()).toBe('Felix Fuchs')
    expect(wrapper.findComponent({ name: 'AvatarEditor' }).props('initials')).toBe('FF')
    expect(tabLabels(wrapper)).toEqual(['Profil', 'Sicherheit', 'Sitzungen', 'Benachrichtigungen', 'E-Mail'])
    const details = wrapper.findComponent({ name: 'ProfileDetails' })
    expect(details.props('editable')).toBe(true)
    expect(details.props('user')).toMatchObject({ username: 'ffuchs', email: 'f@htl.at' })
  })

  it('opens the tab named in the address and switches tabs', async () => {
    route.query = { tab: 'email' }
    const wrapper = await mountProfile()
    expect(wrapper.findComponent({ name: 'EmailPreferences' }).exists()).toBe(true)

    await wrapper.find('[data-tab="security"]').trigger('click')
    expect(wrapper.findComponent({ name: 'SecurityTab' }).exists()).toBe(true)
    expect(wrapper.findComponent({ name: 'EmailPreferences' }).exists()).toBe(false)
    expect(router.replace).toHaveBeenCalledWith({ query: { tab: 'security' } })
  })

  // #165: the sessions tab, also from the address
  it('opens the sessions tab', async () => {
    route.query = { tab: 'sessions' }
    const wrapper = await mountProfile()
    expect(wrapper.findComponent({ name: 'SessionsList' }).exists()).toBe(true)
    expect(wrapper.find('[data-tab="sessions"]').attributes('aria-selected')).toBe('true')
  })

  it('counts the unread notifications on their tab', async () => {
    notifications.unreadCount = 3
    const wrapper = await mountProfile()
    expect(wrapper.find('[data-tab="notifications"] .ui-tabs__count').text()).toBe('3')
  })

  it("sends everyone but admins from another person's profile to their own", async () => {
    route.params.id = '42'
    route.query = { tab: 'security' }
    const wrapper = await mountProfile()

    expect(router.replace).toHaveBeenCalledWith({ name: 'UserProfile', params: { id: '5' }, query: { tab: 'security' } })
    expect(users.fetchUser).not.toHaveBeenCalled()
    expect(wrapper.findComponent({ name: 'SecurityTab' }).exists()).toBe(false)
  })

  it("shows admins another person's profile read-only, without the own tabs", async () => {
    auth.userRole = 'admin'
    auth.isAdmin = true
    route.params.id = '42'
    users.fetchUser.mockResolvedValue({ data: { user_id: 42, firstname: 'Maria', lastname: 'Muster', username: 'mmuster', email: 'm@htl.at', roles: ['Teacher', 'Admin'] } })
    const wrapper = await mountProfile()

    expect(users.fetchUser).toHaveBeenCalledWith(42)
    expect(wrapper.find('h1').text()).toBe('Maria Muster')
    // #153 FG3 (G6, decision P4): one chip per role, in the UI language
    expect(wrapper.findAll('.profile__role').map((chip) => chip.text())).toEqual(['Lehrer', 'Admin'])
    expect(wrapper.find('[role="tablist"]').exists()).toBe(false)
    expect(wrapper.findComponent({ name: 'AvatarEditor' }).exists()).toBe(false)
    const details = wrapper.findComponent({ name: 'ProfileDetails' })
    expect(details.props('editable')).toBe(false)
    expect(details.props('user')).toMatchObject({ username: 'mmuster' })
  })

  // FG3 review: two role names with the same label give one chip
  it('shows a role label once when two role names give the same text', async () => {
    auth.userRole = 'admin'
    auth.isAdmin = true
    route.params.id = '42'
    users.fetchUser.mockResolvedValue({ data: { user_id: 42, firstname: 'Maria', lastname: 'Muster', username: 'mmuster', roles: ['Admin', 'admin'] } })
    const wrapper = await mountProfile()
    expect(wrapper.findAll('.profile__role').map((chip) => chip.text())).toEqual(['Admin'])
  })

  // FE16 review: GET /users/:id needs manage_users, not only the admin role
  it('sends an admin without the right to read accounts to the own profile', async () => {
    auth.userRole = 'admin'
    auth.isAdmin = true
    route.params.id = '42'
    users.fetchUser.mockRejectedValue({ response: { status: 403 } })
    await mountProfile()
    expect(router.replace).toHaveBeenCalledWith({ name: 'UserProfile', params: { id: '5' }, query: {} })
  })

  it('says when the person does not exist', async () => {
    auth.userRole = 'admin'
    auth.isAdmin = true
    route.params.id = '999'
    users.fetchUser.mockRejectedValue({ response: { status: 404 } })
    const wrapper = await mountProfile()

    expect(wrapper.find('[role="alert"]').text()).toContain('nicht gefunden')
    expect(wrapper.findComponent({ name: 'ProfileDetails' }).exists()).toBe(false)
  })
})
