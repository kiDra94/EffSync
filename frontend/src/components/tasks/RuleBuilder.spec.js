import { mount, config } from '@vue/test-utils'
import RuleBuilder from './RuleBuilder.vue'

config.global.stubs = { ...config.global.stubs, teleport: true }

// T105 (07_…:161-164): AND/OR/XOR/NOT over the subtasks at any depth; #147 FE10
describe('RuleBuilder', () => {
  const subtasks = [{ task_id: 21, title: 'Nginx' }, { task_id: 22, title: 'SSL' }]
  const mountIt = (props = {}) => mount(RuleBuilder, { props: { taskId: 7, subtasks, ...props }, attachTo: document.body })
  afterEach(() => { document.body.innerHTML = '' })
  const save = (wrapper) => wrapper.find('[data-test="save-rule"]')

  it('builds a rule from the subtasks and saves it with auto-complete', async () => {
    const wrapper = mountIt()
    expect(wrapper.find('h2').text()).toBe('Abschlussregel')
    await wrapper.find('[data-test="start-rule"]').trigger('click')
    expect(save(wrapper).attributes('disabled')).toBeDefined()
    await wrapper.find('[data-test="add-task"]').trigger('click')
    await wrapper.find('[data-test="add-task"]').trigger('click')
    // the teleport stub renders anew on each change: fetch the elements fresh
    const leaf = (i) => wrapper.findAll('.rule-node__task select')[i]
    await leaf(0).setValue('21')
    await leaf(1).setValue('22')
    await wrapper.find('.rule-node__operator select').setValue('OR')
    await wrapper.find('input[type="checkbox"]').setValue(true)
    expect(save(wrapper).attributes('disabled')).toBeUndefined()
    await save(wrapper).trigger('click')
    expect(wrapper.emitted('save')[0][0]).toEqual({
      rule: { type: 'operator', operator: 'OR', operands: [{ type: 'leaf', task_id: 21 }, { type: 'leaf', task_id: 22 }] },
      autoComplete: true,
    })
  })

  it('names the operators in words and opens an existing rule', () => {
    const rule = { type: 'operator', operator: 'XOR', operands: [{ type: 'leaf', task_id: 21 }] }
    const wrapper = mountIt({ initialRule: rule })
    const options = wrapper.findAll('.rule-node__operator option').map((o) => o.text())
    expect(options).toEqual(['UND: alle müssen erledigt sein', 'ODER: mindestens eine', 'ENTWEDER-ODER: genau eine', 'NICHT: darf nicht erledigt sein'])
    expect(wrapper.find('.rule-node__operator select').element.value).toBe('XOR')
  })

  // FE10 review: a built rule isn't thrown away by one click
  it('asks before it removes a rule with conditions', async () => {
    const rule = { type: 'operator', operator: 'AND', operands: [{ type: 'leaf', task_id: 21 }] }
    const wrapper = mountIt({ initialRule: rule })
    await wrapper.find('.rule-node__remove').trigger('click')
    expect(wrapper.find('[data-test="start-rule"]').exists()).toBe(false)
    expect(wrapper.text()).toContain('Die ganze Regel entfernen?')
    await wrapper.find('[data-test="keep-rule"]').trigger('click')
    expect(wrapper.findAll('.rule-node__task')).toHaveLength(1)
    await wrapper.find('.rule-node__remove').trigger('click')
    await wrapper.find('[data-test="confirm-remove-rule"]').trigger('click')
    expect(wrapper.find('[data-test="start-rule"]').exists()).toBe(true)
  })

  it('removes the whole rule and closes with Abbrechen', async () => {
    const wrapper = mountIt({ initialRule: { type: 'operator', operator: 'AND', operands: [] } })
    await wrapper.find('.rule-node__remove').trigger('click')
    expect(wrapper.find('[data-test="start-rule"]').exists()).toBe(true)
    await wrapper.find('[data-test="cancel"]').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
})
