import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SubtaskBuilder from './SubtaskBuilder.vue'

// T105: the subtasks typed into a new project; #147 FE10: both languages
describe('SubtaskBuilder', () => {
  it('adds, names and removes subtasks', async () => {
    const wrapper = mount(SubtaskBuilder, { props: { modelValue: [], 'onUpdate:modelValue': (v) => wrapper.setProps({ modelValue: v }) } })
    expect(wrapper.text()).toContain('Noch keine Teilaufgaben.')
    await wrapper.find('[data-test="add-subtask"]').trigger('click')
    await wrapper.find('[data-test="add-subtask"]').trigger('click')
    const titles = wrapper.findAll('.subtask-builder__item input')
    expect(titles[0].attributes('aria-label')).toBe('Titel der Teilaufgabe 1')
    await titles[0].setValue('Nginx')
    await wrapper.findAll('.subtask-builder__item select')[0].setValue('3')
    expect(wrapper.props('modelValue')).toEqual([
      { title: 'Nginx', priority_id: 3, status: 'TODO', progress: 0 },
      { title: '', priority_id: 2, status: 'TODO', progress: 0 },
    ])
    await wrapper.findAll('[data-test="remove-subtask"]')[1].trigger('click')
    expect(wrapper.props('modelValue')).toHaveLength(1)
  })
})
