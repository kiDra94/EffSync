import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TaskMemberChips from './TaskMemberChips.vue'

// the members chosen for a new task (Definition of done: out of TaskForm)
describe('TaskMemberChips', () => {
  it('shows each chosen member with initials and removes one', async () => {
    const members = [
      { user_id: 2, firstname: 'Anna', lastname: 'Lehrer', username: 'alehrerin' },
      { user_id: 4, firstname: 'Felix', lastname: 'Fuchs', username: 'ffuchs' },
    ]
    const wrapper = mount(TaskMemberChips, { props: { members } })

    const chips = wrapper.findAll('.member-chip')
    expect(chips.map((c) => c.find('.chip-avatar').text())).toEqual(['AL', 'FF'])
    expect(chips[1].find('.chip-name').text()).toBe('Felix Fuchs')
    // #164: the selection list has no e-mail, so the tooltip names the username
    expect(chips[1].attributes('title')).toBe('Felix Fuchs (@ffuchs)')
    // #147 FE17: the button is named after the person
    expect(chips[1].find('.chip-remove').attributes('aria-label')).toBe('Felix Fuchs entfernen')
    await chips[1].find('.chip-remove').trigger('click')
    expect(wrapper.emitted('remove')).toEqual([[4]])
  })
})
