import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const store = vi.hoisted(() => ({ fetchComments: vi.fn(), addComment: vi.fn() }))
vi.mock('@/stores/entities/taskCommentStore', () => ({ useTaskCommentStore: () => store }))
const memberStore = vi.hoisted(() => ({ fetchMembers: vi.fn() }))
vi.mock('@/stores/entities/taskMemberStore', () => ({ useTaskMemberStore: () => memberStore }))
// the writer is Anna (user 2)
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => ({ userId: 2 }) }))

import TaskComments from './TaskComments.vue'

const anna = { user_id: 2, firstname: 'Anna', lastname: 'Lehrer' }
const people = [
  { user_id: 2, role: 'creator', user: { user_id: 2, username: 'alehrerin', firstname: 'Anna', lastname: 'Lehrer' } },
  { user_id: 4, role: 'assigned', user: { user_id: 4, username: 'ffuchs', firstname: 'Felix', lastname: 'Fuchs' } },
  { user_id: 5, role: 'member', user: { user_id: 5, username: 'lgruber', firstname: 'Lukas', lastname: 'Gruber' } },
]

/** Types into the comment box with the caret at the end, as a user would. */
async function type(wrapper, text) {
  const area = wrapper.find('textarea')
  area.element.value = text
  area.element.setSelectionRange(text.length, text.length)
  await area.trigger('input')
  await flushPromises()
}

// T09, T74, decision Q16 (M27): the comment section of the task detail view
describe('TaskComments', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    memberStore.fetchMembers.mockResolvedValue({ data: people })
    store.fetchComments.mockResolvedValue([
      { comment_id: 1, content: 'Bitte ansehen @ffuchs', created_at: '2026-11-09T09:00:00Z', users: anna },
    ])
  })

  it('lists the comments with author and the @mention marked', async () => {
    const wrapper = mount(TaskComments, { props: { taskId: 7 } })
    await flushPromises()

    expect(store.fetchComments).toHaveBeenCalledWith(7)
    const item = wrapper.find('.comment-item')
    expect(item.text()).toContain('Anna Lehrer')
    expect(item.text()).toContain('Bitte ansehen @ffuchs')
    expect(item.find('.mention').text()).toBe('@ffuchs')
  })

  // FE9 review: the deleted author and the date in the UI's language
  it('names a deleted author and dates the comment in the UI language', async () => {
    const { authorOf, dateOf } = await import('@/composables/useTaskThread')
    const t = (key) => ({ 'comments.deletedUser': 'Deleted user' })[key]
    expect(authorOf({ users: null }, t)).toBe('Deleted user')
    expect(dateOf({ created_at: '2026-11-18T10:05:00' }, 'en')).toBe('18/11/2026, 10:05')
  })

  it('shows a hint when there are no comments yet', async () => {
    store.fetchComments.mockResolvedValue([])
    const wrapper = mount(TaskComments, { props: { taskId: 7 } })
    await flushPromises()

    expect(wrapper.find('.comments-empty').exists()).toBe(true)
  })

  it('writes a comment and adds it to the list', async () => {
    store.addComment.mockResolvedValue({
      comment_id: 2, content: 'Danke @alehrerin', created_at: '2026-11-10T09:00:00Z', users: anna,
    })
    const wrapper = mount(TaskComments, { props: { taskId: 7 } })
    await flushPromises()

    await wrapper.find('textarea').setValue('  Danke @alehrerin  ')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(store.addComment).toHaveBeenCalledWith(7, 'Danke @alehrerin')
    expect(wrapper.findAll('.comment-item')).toHaveLength(2)
    expect(wrapper.find('textarea').element.value).toBe('')
  })

  it('does not send an empty comment', async () => {
    const wrapper = mount(TaskComments, { props: { taskId: 7 } })
    await flushPromises()

    await wrapper.find('textarea').setValue('   ')
    expect(wrapper.find('button[type="submit"]').attributes('disabled')).toBeDefined()
    await wrapper.find('form').trigger('submit')
    expect(store.addComment).not.toHaveBeenCalled()
  })

  it('keeps the text and shows a message when sending fails', async () => {
    store.addComment.mockRejectedValue(new Error('offline'))
    const wrapper = mount(TaskComments, { props: { taskId: 7 } })
    await flushPromises()

    await wrapper.find('textarea').setValue('Hallo')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('.comments-error').text()).toBe('Der Kommentar konnte nicht gespeichert werden.')
    expect(wrapper.find('textarea').element.value).toBe('Hallo')
  })

  it('shows a message when loading fails', async () => {
    store.fetchComments.mockRejectedValue(new Error('offline'))
    const wrapper = mount(TaskComments, { props: { taskId: 7 } })
    await flushPromises()

    expect(wrapper.find('.comments-error').text()).toBe('Die Kommentare konnten nicht geladen werden.')
  })

  // #164 P1: the comment box says who is notified
  it('says that the people on the task are notified', async () => {
    const wrapper = mount(TaskComments, { props: { taskId: 7 } })
    await flushPromises()

    const hint = wrapper.find('.comments-hint')
    expect(hint.text()).toBe('Alle an der Aufgabe sehen Kommentare und werden benachrichtigt.')
    expect(wrapper.find('textarea').attributes('aria-describedby')).toContain(hint.attributes('id'))
  })

  // #164 G15 (P2): the @ autocomplete
  describe('the @ autocomplete', () => {
    it('loads the people on the task only once an @ is typed', async () => {
      const wrapper = mount(TaskComments, { props: { taskId: 7 } })
      await flushPromises()
      expect(memberStore.fetchMembers).not.toHaveBeenCalled()

      await type(wrapper, 'Hallo @')
      await type(wrapper, 'Hallo @f')
      expect(memberStore.fetchMembers).toHaveBeenCalledTimes(1)
      expect(memberStore.fetchMembers).toHaveBeenCalledWith(7)
    })

    it('offers the people on the task without the writer, filtered as you type', async () => {
      const wrapper = mount(TaskComments, { props: { taskId: 7 } })
      await flushPromises()

      await type(wrapper, '@')
      const area = wrapper.find('textarea')
      const list = wrapper.find('[role="listbox"]')
      expect(list.findAll('[role="option"]').map((o) => o.text())).toEqual(['FFFelix Fuchs@ffuchs', 'LGLukas Gruber@lgruber'])
      expect(area.attributes('aria-autocomplete')).toBe('list')
      expect(area.attributes('aria-controls')).toBe(list.attributes('id'))
      expect(area.attributes('aria-activedescendant')).toBe(list.findAll('[role="option"]')[0].attributes('id'))

      await type(wrapper, '@gr')
      expect(wrapper.findAll('[role="option"]').map((o) => o.find('.mention-username').text())).toEqual(['@lgruber'])

      await type(wrapper, '@xyz')
      expect(wrapper.find('[role="listbox"]').exists()).toBe(false)
      expect(area.attributes('aria-activedescendant')).toBeUndefined()
    })

    it('picks with the arrows and Enter, and inserts "@username "', async () => {
      const wrapper = mount(TaskComments, { props: { taskId: 7 } })
      await flushPromises()

      await type(wrapper, 'Danke @')
      const area = wrapper.find('textarea')
      await area.trigger('keydown', { key: 'ArrowDown' })
      expect(wrapper.findAll('[role="option"]')[1].attributes('aria-selected')).toBe('true')
      await area.trigger('keydown', { key: 'ArrowDown' })
      expect(wrapper.findAll('[role="option"]')[0].attributes('aria-selected')).toBe('true')
      await area.trigger('keydown', { key: 'ArrowUp' })
      await area.trigger('keydown', { key: 'Enter' })
      await flushPromises()

      expect(area.element.value).toBe('Danke @lgruber ')
      expect(area.element.selectionStart).toBe(15)
      expect(wrapper.find('[role="listbox"]').exists()).toBe(false)
      expect(store.addComment).not.toHaveBeenCalled()
    })

    it('picks with Tab and with a click', async () => {
      const wrapper = mount(TaskComments, { props: { taskId: 7 } })
      await flushPromises()

      await type(wrapper, '@fe')
      await wrapper.find('textarea').trigger('keydown', { key: 'Tab' })
      expect(wrapper.find('textarea').element.value).toBe('@ffuchs ')

      await type(wrapper, '@ffuchs und @l')
      await wrapper.find('[role="option"]').trigger('click')
      expect(wrapper.find('textarea').element.value).toBe('@ffuchs und @lgruber ')
    })

    it('closes on Escape without closing the panel, and keeps the text', async () => {
      const wrapper = mount(TaskComments, { props: { taskId: 7 }, attachTo: document.body })
      await flushPromises()
      const outer = vi.fn()
      document.body.addEventListener('keydown', outer)

      await type(wrapper, '@f')
      await wrapper.find('textarea').trigger('keydown', { key: 'Escape' })
      expect(wrapper.find('[role="listbox"]').exists()).toBe(false)
      expect(wrapper.find('textarea').element.value).toBe('@f')
      expect(outer).not.toHaveBeenCalled()

      // with the list closed, Escape is the panel's again
      await wrapper.find('textarea').trigger('keydown', { key: 'Escape' })
      expect(outer).toHaveBeenCalledTimes(1)
      document.body.removeEventListener('keydown', outer)
      wrapper.unmount()
    })

    it('still sends a mention typed by hand when the people cannot be loaded', async () => {
      memberStore.fetchMembers.mockRejectedValue({ response: { status: 403 } })
      store.addComment.mockResolvedValue({ comment_id: 3, content: '@ffuchs hi', created_at: '2026-11-10T09:00:00Z', users: anna })
      const wrapper = mount(TaskComments, { props: { taskId: 7 } })
      await flushPromises()

      await type(wrapper, '@ffuchs hi')
      expect(wrapper.find('[role="listbox"]').exists()).toBe(false)
      await wrapper.find('form').trigger('submit')
      await flushPromises()
      expect(store.addComment).toHaveBeenCalledWith(7, '@ffuchs hi')
    })

    // #164 review: the panel stays mounted when another task opens
    it('loads the people of the new task after the task changed', async () => {
      const wrapper = mount(TaskComments, { props: { taskId: 7 } })
      await flushPromises()
      await type(wrapper, '@')
      expect(wrapper.findAll('[role="option"]')).toHaveLength(2)

      memberStore.fetchMembers.mockResolvedValue({ data: [people[0], { user_id: 6, user: { user_id: 6, username: 'jbauer', firstname: 'Julia', lastname: 'Bauer' } }] })
      await wrapper.setProps({ taskId: 8 })
      await type(wrapper, '@')
      expect(memberStore.fetchMembers).toHaveBeenLastCalledWith(8)
      expect(wrapper.findAll('[role="option"]').map((o) => o.find('.mention-username').text())).toEqual(['@jbauer'])
    })

    // #164 review: a failed load is tried again with the next @
    it('tries again after a failed load', async () => {
      memberStore.fetchMembers.mockRejectedValueOnce(new Error('offline'))
      const wrapper = mount(TaskComments, { props: { taskId: 7 } })
      await flushPromises()

      await type(wrapper, '@')
      expect(wrapper.find('[role="listbox"]').exists()).toBe(false)
      await type(wrapper, '@f')
      expect(memberStore.fetchMembers).toHaveBeenCalledTimes(2)
      expect(wrapper.findAll('[role="option"]')).toHaveLength(1)
    })

    // #164 review: Enter that ends an IME composition is the input method's
    it('leaves Enter alone while an input method composes', async () => {
      const wrapper = mount(TaskComments, { props: { taskId: 7 } })
      await flushPromises()

      await type(wrapper, '@f')
      await wrapper.find('textarea').trigger('keydown', { key: 'Enter', isComposing: true })
      expect(wrapper.find('textarea').element.value).toBe('@f')
      expect(wrapper.find('[role="listbox"]').exists()).toBe(true)
    })
  })
})
