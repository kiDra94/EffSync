import { mount } from '@vue/test-utils'
import UiTextarea from './UiTextarea.vue'

describe('UiTextarea', () => {
  it('works with v-model and marks errors', async () => {
    const wrapper = mount(UiTextarea, { props: { modelValue: '', invalid: true } })
    await wrapper.find('textarea').setValue('Beschreibung')
    expect(wrapper.emitted('update:modelValue')[0]).toEqual(['Beschreibung'])
    expect(wrapper.find('textarea').attributes('aria-invalid')).toBe('true')
  })
})
