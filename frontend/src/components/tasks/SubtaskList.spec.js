import { mount } from '@vue/test-utils'
import SubtaskList from './SubtaskList.vue'

// #147 FE9 (frame 6-2; Q8, T100, T105): the project's subtasks in the detail panel
describe('SubtaskList', () => {
  const tasks = [
    { task_id: 1, title: 'Wetterstation', completion_rule: { type: 'operator', operator: 'AND', operands: [{ type: 'leaf', task_id: 2 }, { type: 'leaf', task_id: 3 }] }, auto_complete: true },
    { task_id: 2, title: 'Sensoren', parent_task_id: 1, status: 'COMPLETED', progress: 100, assigned_to: 4 },
    { task_id: 3, title: 'Server', parent_task_id: 1, status: 'IN_PROGRESS', progress: 40 },
    { task_id: 4, title: 'Protokoll', parent_task_id: 1, status: 'IN_REVIEW', progress: 100 },
  ]
  const mountIt = (props = {}) => mount(SubtaskList, { props: { task: tasks[0], tasks, people: { 4: 'Felix Fuchs' }, canEdit: true, canTick: true, ...props } })

  it('counts the done subtasks and writes out the rule', () => {
    const wrapper = mountIt()
    expect(wrapper.find('h3').text()).toBe('Teilaufgaben 1/3')
    expect(wrapper.find('.subtasks__rule').text()).toContain('Automatisch erledigt, wenn')
    expect(wrapper.find('.subtasks__rule').text()).toContain('Sensoren UND Server')
  })

  it('ticks a subtask only from 100 % and keeps the box with the data (T100)', async () => {
    const wrapper = mountIt()
    const boxes = wrapper.findAll('input[type="checkbox"]')
    expect(boxes.map((b) => b.element.checked)).toEqual([true, false, false])
    expect(boxes[1].attributes('disabled')).toBeDefined()
    await boxes[2].setValue(true)
    expect(wrapper.emitted('move')).toEqual([[expect.objectContaining({ task_id: 4 }), 'COMPLETED']])
    expect(boxes[2].element.checked).toBe(false)
  })

  it('shows the assignee and offers the rule and a new subtask to who may edit', async () => {
    const wrapper = mountIt()
    expect(wrapper.find('.ui-avatar').attributes('title')).toBe('Felix Fuchs')
    await wrapper.find('[data-test="edit-rule"]').trigger('click')
    await wrapper.find('[data-test="add-subtask"]').trigger('click')
    expect(wrapper.emitted('rule')).toHaveLength(1)
    expect(wrapper.emitted('add')).toHaveLength(1)
    // #174 SR5: a member without W still ticks (a status change), but
    // neither edits the rule nor adds a subtask
    const reader = mountIt({ canEdit: false })
    expect(reader.find('[data-test="edit-rule"]').exists()).toBe(false)
    expect(reader.find('[data-test="add-subtask"]').exists()).toBe(false)
    expect(reader.findAll('input[type="checkbox"]')[2].attributes('disabled')).toBeUndefined()
    const outsider = mountIt({ canEdit: false, canTick: false })
    expect(outsider.findAll('input[type="checkbox"]').every((box) => box.attributes('disabled') !== undefined)).toBe(true)
  })

  it('says when there is no rule, and when there are no subtasks', () => {
    expect(mountIt({ task: { ...tasks[0], completion_rule: null } }).find('.subtasks__rule').text()).toContain('Keine Abschlussregel')
    expect(mountIt({ tasks: [tasks[0]] }).text()).toContain('Noch keine Teilaufgaben.')
  })
})
