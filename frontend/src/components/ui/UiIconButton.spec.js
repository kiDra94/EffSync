import { mount } from '@vue/test-utils'
import UiIconButton from './UiIconButton.vue'

// FE3 (C6): an icon-only button always has a name
describe('UiIconButton', () => {
  it('uses its label as accessible name and tooltip', () => {
    const wrapper = mount(UiIconButton, { props: { label: 'Benachrichtigungen' }, slots: { default: '<svg/>' } })
    expect(wrapper.attributes('aria-label')).toBe('Benachrichtigungen')
    expect(wrapper.attributes('title')).toBe('Benachrichtigungen')
    expect(wrapper.attributes('type')).toBe('button')
  })

  it('emits click', async () => {
    const wrapper = mount(UiIconButton, { props: { label: 'Schließen' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })
})
