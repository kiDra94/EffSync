import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const taskStore = vi.hoisted(() => ({ unlockWithDeadline: vi.fn() }))
vi.mock('@/stores/entities/taskStore', () => ({ useTaskStore: () => taskStore }))

import TaskLockNotice from './TaskLockNotice.vue'

// Feature #27 (Definition of done: out of TaskForm): why a task is locked, and the unlock.
// #147 FE10: both languages, the new deadline in local time (K5), messages inline
describe('TaskLockNotice', () => {
  beforeEach(() => vi.clearAllMocks())

  it('names the reason of the lock', () => {
    const reason = (task) => mount(TaskLockNotice, { props: { task } }).find('.lock-notice__reason').text()

    expect(reason({ task_id: 1, locked_reason: 'OVERDUE' })).toContain('Überfällig, automatisch gesperrt')
    expect(reason({ task_id: 1, locked_reason: 'MANUAL' })).toContain('Manuell gesperrt')
    expect(reason({ task_id: 1, is_student_submission_locked: true, student_submission_status: { latest_grade: '2' } }))
      .toContain('Deine Abgabe wurde bewertet (2)')
  })

  it('offers no unlock to anyone but the creator', () => {
    const wrapper = mount(TaskLockNotice, { props: { task: { task_id: 1 }, canUnlock: false } })

    expect(wrapper.find('[data-test="unlock"]').exists()).toBe(false)
  })

  it('unlocks with the new deadline in local time and tells the form', async () => {
    taskStore.unlockWithDeadline.mockResolvedValue(undefined)
    const wrapper = mount(TaskLockNotice, { props: { task: { task_id: 7, locked_reason: 'MANUAL' }, canUnlock: true } })

    await wrapper.find('[data-test="unlock"]').trigger('click')
    await wrapper.find('#unlock-deadline').setValue('2030-12-01')
    await wrapper.find('.lock-notice__form input[type="time"]').setValue('10:00')
    await wrapper.find('[data-test="unlock-save"]').trigger('click')
    await flushPromises()

    expect(taskStore.unlockWithDeadline).toHaveBeenCalledWith(7, new Date(2030, 11, 1, 10, 0).toISOString())
    expect(wrapper.emitted('unlocked')).toHaveLength(1)
    expect(wrapper.find('.lock-notice__form').exists()).toBe(false)
  })

  it('asks for a deadline with a time before unlocking', async () => {
    const wrapper = mount(TaskLockNotice, { props: { task: { task_id: 7 }, canUnlock: true } })

    await wrapper.find('[data-test="unlock"]').trigger('click')
    await wrapper.find('[data-test="unlock-save"]').trigger('click')
    expect(wrapper.find('[role="alert"]').text()).toBe('Bitte gib eine Deadline an.')
    await wrapper.find('#unlock-deadline').setValue('2030-12-01')
    await wrapper.find('[data-test="unlock-save"]').trigger('click')
    expect(wrapper.find('[role="alert"]').text()).toBe('Bitte auch eine Uhrzeit angeben.')
    expect(taskStore.unlockWithDeadline).not.toHaveBeenCalled()
  })

  it('shows the server message when the unlock fails', async () => {
    taskStore.unlockWithDeadline.mockRejectedValue({ response: { data: { message: 'Nicht erlaubt' } } })
    const wrapper = mount(TaskLockNotice, { props: { task: { task_id: 7 }, canUnlock: true } })
    await wrapper.find('[data-test="unlock"]').trigger('click')
    await wrapper.find('#unlock-deadline').setValue('2030-12-01')
    await wrapper.find('.lock-notice__form input[type="time"]').setValue('10:00')
    await wrapper.find('[data-test="unlock-save"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').text()).toBe('Nicht erlaubt')
  })
})
