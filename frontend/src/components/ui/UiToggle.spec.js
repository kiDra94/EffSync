import { mount } from '@vue/test-utils'
import UiToggle from './UiToggle.vue'

describe('UiToggle', () => {
  it('is a labelled switch', () => {
    const wrapper = mount(UiToggle, { props: { modelValue: true, label: 'Private Aufgabe' } })
    const button = wrapper.find('button')
    expect(button.attributes('role')).toBe('switch')
    expect(button.attributes('aria-checked')).toBe('true')
    expect(wrapper.text()).toContain('Private Aufgabe')
  })

  it('flips its value on click', async () => {
    const wrapper = mount(UiToggle, { props: { modelValue: false, label: 'x' } })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('update:modelValue')[0]).toEqual([true])
  })
})
