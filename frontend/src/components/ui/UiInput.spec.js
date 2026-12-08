import { mount } from '@vue/test-utils'
import UiInput from './UiInput.vue'

describe('UiInput', () => {
  it('works with v-model', async () => {
    const wrapper = mount(UiInput, { props: { modelValue: 'a' } })
    expect(wrapper.find('input').element.value).toBe('a')
    await wrapper.find('input').setValue('Wetterstation')
    expect(wrapper.emitted('update:modelValue')[0]).toEqual(['Wetterstation'])
  })

  it('passes type and placeholder through, and marks errors', () => {
    const wrapper = mount(UiInput, { props: { modelValue: '', invalid: true, type: 'email' }, attrs: { placeholder: 'E-Mail' } })
    const input = wrapper.find('input')
    expect(input.attributes('type')).toBe('email')
    expect(input.attributes('placeholder')).toBe('E-Mail')
    expect(input.attributes('aria-invalid')).toBe('true')
  })
})
