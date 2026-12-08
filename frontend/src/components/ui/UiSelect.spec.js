import { mount } from '@vue/test-utils'
import UiSelect from './UiSelect.vue'

describe('UiSelect', () => {
  const options = [{ value: 1, label: 'Niedrig' }, { value: 4, label: 'Dringend' }]

  it('lists the options and selects the model value', () => {
    const wrapper = mount(UiSelect, { props: { modelValue: 4, options } })
    expect(wrapper.findAll('option').map((o) => o.text())).toEqual(['Niedrig', 'Dringend'])
    expect(wrapper.find('select').element.selectedIndex).toBe(1)
  })

  it('emits the original value, not a string', async () => {
    const wrapper = mount(UiSelect, { props: { modelValue: 1, options } })
    await wrapper.find('select').setValue('1')
    expect(wrapper.emitted('update:modelValue')[0]).toEqual([4])
  })

  it('shows no option as chosen when the value matches none, so the first can still be picked', async () => {
    const wrapper = mount(UiSelect, { props: { modelValue: null, options } })
    expect(wrapper.find('select').element.value).toBe('-1')
    await wrapper.find('select').setValue('0')
    expect(wrapper.emitted('update:modelValue')[0]).toEqual([1])
  })

  it('offers an empty choice with a placeholder', () => {
    const wrapper = mount(UiSelect, { props: { modelValue: null, options, placeholder: 'Bitte wählen' } })
    expect(wrapper.findAll('option')[0].text()).toBe('Bitte wählen')
  })
})
