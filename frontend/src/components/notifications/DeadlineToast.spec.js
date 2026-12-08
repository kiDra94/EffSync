import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'

const store = vi.hoisted(() => ({ removeToast: vi.fn() }))
vi.mock('@/stores/notificationStore', () => ({ useNotificationStore: () => store }))

import DeadlineToast from './DeadlineToast.vue'

const toast = (type, extra = {}) => ({ toastId: 7, type, text: '"Mathe" ist überfällig', ...extra })
const mountToast = (notification, duration = 5000) => mount(DeadlineToast, { props: { notification, duration } })

// Feature #27 and #147 FE16: a short notice for deadlines and locked tasks;
// it closes itself, but waits while the pointer or the focus is on it (WCAG 2.2.1)
describe('DeadlineToast', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
  })
  afterEach(() => vi.useRealTimers())

  it('names the kind and shows the text', () => {
    const wrapper = mountToast(toast('task_overdue'))
    expect(wrapper.find('.toast__title').text()).toBe('Überfällig')
    expect(wrapper.text()).toContain('"Mathe" ist überfällig')
    expect(wrapper.find('.toast').classes()).toContain('is-overdue')
  })

  it('shows a locked task in the UI language', () => {
    const wrapper = mountToast(toast('task_locked', { textKey: 'toast.locked', params: { title: 'Referat' } }))
    expect(wrapper.find('.toast__title').text()).toBe('Gesperrt')
    expect(wrapper.text()).toContain('Die Aufgabe „Referat“ wurde automatisch gesperrt.')
  })

  it('closes itself after its time', () => {
    mountToast(toast('task_deadline'))
    vi.advanceTimersByTime(4900)
    expect(store.removeToast).not.toHaveBeenCalled()
    vi.advanceTimersByTime(500)
    expect(store.removeToast).toHaveBeenCalledWith(7)
  })

  it('waits while the pointer or the focus is on it', async () => {
    const wrapper = mountToast(toast('task_deadline'))
    vi.advanceTimersByTime(3000)
    await wrapper.find('.toast').trigger('mouseenter')
    vi.advanceTimersByTime(10000)
    expect(store.removeToast).not.toHaveBeenCalled()

    await wrapper.find('.toast').trigger('mouseleave')
    vi.advanceTimersByTime(1900)
    expect(store.removeToast).not.toHaveBeenCalled()
    vi.advanceTimersByTime(500)
    expect(store.removeToast).toHaveBeenCalledWith(7)

    store.removeToast.mockClear()
    const focused = mountToast(toast('task_deadline'))
    await focused.find('.toast').trigger('focusin')
    vi.advanceTimersByTime(10000)
    expect(store.removeToast).not.toHaveBeenCalled()
  })

  it('closes at once with its button', async () => {
    const wrapper = mountToast(toast('task_deadline'))
    const close = wrapper.find('button[aria-label="Schließen"]')
    await close.trigger('click')
    vi.advanceTimersByTime(400)
    expect(store.removeToast).toHaveBeenCalledWith(7)
    expect(store.removeToast).toHaveBeenCalledTimes(1)
  })
})
