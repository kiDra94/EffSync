import { mount } from '@vue/test-utils'
import UiSegmented from './UiSegmented.vue'

// FE3 (C7): a radio group with arrow keys and one tab stop
describe('UiSegmented', () => {
  const options = [{ value: 'board', label: 'Board' }, { value: 'list', label: 'Liste' }, { value: 'cal', label: 'Kalender' }]
  const mountIt = (modelValue = 'board') => mount(UiSegmented, { props: { modelValue, options, label: 'Ansicht' }, attachTo: document.body })

  it('is a labelled radio group with the current value checked', () => {
    const wrapper = mountIt('list')
    expect(wrapper.attributes('role')).toBe('radiogroup')
    expect(wrapper.attributes('aria-label')).toBe('Ansicht')
    const radios = wrapper.findAll('[role="radio"]')
    expect(radios.map((r) => r.attributes('aria-checked'))).toEqual(['false', 'true', 'false'])
    expect(radios.map((r) => r.attributes('tabindex'))).toEqual(['-1', '0', '-1'])
  })

  it('stays reachable with Tab when the value matches no option', () => {
    const wrapper = mountIt('gone')
    expect(wrapper.findAll('[role="radio"]').map((r) => r.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
  })

  it('selects on click', async () => {
    const wrapper = mountIt()
    await wrapper.findAll('[role="radio"]')[2].trigger('click')
    expect(wrapper.emitted('update:modelValue')[0]).toEqual(['cal'])
  })

  it('moves with the arrow keys and wraps around', async () => {
    const wrapper = mountIt('board')
    await wrapper.findAll('[role="radio"]')[0].trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:modelValue')[0]).toEqual(['list'])
    await wrapper.findAll('[role="radio"]')[0].trigger('keydown', { key: 'ArrowLeft' })
    expect(wrapper.emitted('update:modelValue')[1]).toEqual(['cal'])
  })

  it('keeps a name for icon-only options', () => {
    const wrapper = mount(UiSegmented, { props: { modelValue: 'board', label: 'Ansicht', iconOnly: true, options: [{ value: 'board', label: 'Board' }] } })
    expect(wrapper.find('[role="radio"]').attributes('aria-label')).toBe('Board')
    expect(wrapper.find('.ui-seg__label').exists()).toBe(false)
  })
})
