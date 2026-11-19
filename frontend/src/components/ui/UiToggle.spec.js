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

  // #147 FE16: a line that explains it, read with the switch; locked while saving
  it('is described by its line and can be locked', async () => {
    const wrapper = mount(UiToggle, { props: { modelValue: false, label: 'Fristen', description: 'Eine E-Mail vor der Frist', disabled: true } })
    const button = wrapper.find('button')
    const description = wrapper.find(`#${button.attributes('aria-describedby')}`)
    expect(description.text()).toBe('Eine E-Mail vor der Frist')
    expect(button.attributes('disabled')).toBeDefined()
    // the name is the label alone, the line is the description
    expect(wrapper.find(`#${button.attributes('aria-labelledby')}`).text()).toBe('Fristen')
  })
})
