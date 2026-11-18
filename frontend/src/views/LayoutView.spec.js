import { shallowMount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import LayoutView from './LayoutView.vue'
import { useAuthStore } from '@/stores/authStore'
import { useTaskStore } from '@/stores/entities/taskStore'
import { useNotificationStore } from '@/stores/notificationStore'
import { useSettingsStore } from '@/stores/settingsStore'

// #147 FE5: the shell loads what the sidebar and the bell need
describe('LayoutView', () => {
  const mountIt = async (meta = {}) => {
    useAuthStore.mockReturnValue({ isAuthenticated: true, userRole: 'teacher', loadProfilePicture: vi.fn() })
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/', meta, component: { template: '<div />' } }] })
    router.push('/')
    await router.isReady()
    const notifications = useNotificationStore()
    vi.spyOn(notifications, 'fetchNotifications').mockResolvedValue()
    vi.spyOn(notifications, 'initSocketListeners').mockImplementation(() => {})
    vi.spyOn(useSettingsStore(), 'ensureLoaded').mockImplementation(() => {})
    const wrapper = shallowMount(LayoutView, { global: { plugins: [router] } })
    await flushPromises()
    return { wrapper, notifications }
  }

  it('loads the tasks for the open-task count and starts the notifications', async () => {
    const getTasks = vi.spyOn(useTaskStore(), 'getTasks').mockResolvedValue()
    const { notifications } = await mountIt()
    expect(getTasks).toHaveBeenCalled()
    expect(notifications.initSocketListeners).toHaveBeenCalled()
  })

  // FE5 review: a page like the chat fills the screen and scrolls inside itself
  it('gives a page the full height when its route asks for it', async () => {
    vi.spyOn(useTaskStore(), 'getTasks').mockResolvedValue()
    expect((await mountIt()).wrapper.find('.app-shell__sheet--fill').exists()).toBe(false)
    expect((await mountIt({ fill: true })).wrapper.find('.app-shell__sheet--fill').exists()).toBe(true)
  })

  it('stays up when the tasks cannot be loaded (no unhandled error)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(useTaskStore(), 'getTasks').mockRejectedValue(new Error('Network Error'))
    const { wrapper, notifications } = await mountIt()
    expect(wrapper.find('main#main').exists()).toBe(true)
    // handled: the count stays empty, the failure is logged
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Aufgaben'), expect.any(Error))
    expect(notifications.initSocketListeners).toHaveBeenCalled()
  })
})
