import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const store = vi.hoisted(() => ({ fetchGradeRemarks: vi.fn(), addGradeRemark: vi.fn() }))
vi.mock('@/stores/entities/taskCommentStore', () => ({ useTaskCommentStore: () => store }))

import TaskGradeRemarks from './TaskGradeRemarks.vue'

const anna = { user_id: 2, firstname: 'Anna', lastname: 'Lehrer' }

// #164 P1: the remarks start collapsed; the tests open them first
async function mountOpen(props) {
  const wrapper = mount(TaskGradeRemarks, { props })
  await flushPromises()
  await wrapper.find('.remarks-toggle').trigger('click')
  return wrapper
}

// T74, decision Q16 (M27): the teachers' grading remarks in the task detail view
describe('TaskGradeRemarks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    store.fetchGradeRemarks.mockResolvedValue([
      { comment_id: 1, text: 'Saubere Gliederung', created_at: '2026-11-09T09:00:00Z', users: anna },
    ])
  })

  it('lists the remarks with their author', async () => {
    const wrapper = await mountOpen({ taskId: 7, canWrite: false })

    expect(store.fetchGradeRemarks).toHaveBeenCalledWith(7)
    expect(wrapper.find('.remark-item').text()).toContain('Saubere Gliederung')
    expect(wrapper.find('.remark-item').text()).toContain('Anna Lehrer')
  })

  it('has no form for students', async () => {
    const wrapper = await mountOpen({ taskId: 7, canWrite: false })

    expect(wrapper.find('form').exists()).toBe(false)
  })

  it('lets a teacher write a remark', async () => {
    store.addGradeRemark.mockResolvedValue({
      comment_id: 2, text: 'Quellen fehlen', created_at: '2026-11-10T09:00:00Z', users: anna,
    })
    const wrapper = await mountOpen({ taskId: 7, canWrite: true })

    await wrapper.find('textarea').setValue('Quellen fehlen')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(store.addGradeRemark).toHaveBeenCalledWith(7, 'Quellen fehlen')
    expect(wrapper.findAll('.remark-item')).toHaveLength(2)
    expect(wrapper.find('textarea').element.value).toBe('')
  })

  it('stays hidden for a user who may not read the remarks (403)', async () => {
    store.fetchGradeRemarks.mockRejectedValue({ response: { status: 403 } })
    const wrapper = mount(TaskGradeRemarks, { props: { taskId: 7, canWrite: false } })
    await flushPromises()

    expect(wrapper.find('.grade-remarks').exists()).toBe(false)
  })

  it('shows a message when saving fails', async () => {
    store.addGradeRemark.mockRejectedValue(new Error('offline'))
    const wrapper = await mountOpen({ taskId: 7, canWrite: true })

    await wrapper.find('textarea').setValue('Quellen fehlen')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('.remarks-error').text()).toBe('Die Anmerkung konnte nicht gespeichert werden.')
  })

  // #164 P1: set apart from the comments, which notify
  it('starts collapsed with its count, and opens on a click', async () => {
    const wrapper = mount(TaskGradeRemarks, { props: { taskId: 7, canWrite: true } })
    await flushPromises()

    const toggle = wrapper.find('.remarks-toggle')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(toggle.text()).toContain('Anmerkungen zur Bewertung')
    expect(wrapper.find('.remarks-count').text()).toBe('1')
    expect(wrapper.find('.remark-item').exists()).toBe(false)
    expect(wrapper.find('textarea').exists()).toBe(false)

    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(wrapper.find(`#${toggle.attributes('aria-controls')}`).exists()).toBe(true)
    expect(wrapper.find('.remark-item').exists()).toBe(true)
  })

  // D1: students on the task read them too, so the hint doesn't say "only teachers see"
  it('says that only teachers write here and nobody is notified', async () => {
    const wrapper = await mountOpen({ taskId: 7, canWrite: true })

    const hint = wrapper.find('.remarks-hint')
    expect(hint.text()).toBe('Nur Lehrkräfte schreiben hier · keine Benachrichtigung')
    expect(wrapper.find('textarea').attributes('aria-describedby')).toBe(hint.attributes('id'))
  })

  // #164 review: a failed load must not read as "0 remarks" behind the closed toggle
  it('opens and shows the error when loading fails, without a count', async () => {
    store.fetchGradeRemarks.mockRejectedValue(new Error('500'))
    const wrapper = mount(TaskGradeRemarks, { props: { taskId: 7, canWrite: false } })
    await flushPromises()

    expect(wrapper.find('.remarks-toggle').attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('.remarks-error').text()).toBe('Die Anmerkungen konnten nicht geladen werden.')
    expect(wrapper.find('.remarks-count').exists()).toBe(false)
  })
})
