import { mount } from '@vue/test-utils'
import UiButton from './UiButton.vue'

// FE3: the button of the design system (frame 2-2)
describe('UiButton', () => {
  it('is a type="button" secondary button by default', () => {
    const wrapper = mount(UiButton, { slots: { default: 'Abbrechen' } })
    expect(wrapper.attributes('type')).toBe('button')
    expect(wrapper.classes()).toContain('ui-btn--secondary')
    expect(wrapper.text()).toBe('Abbrechen')
  })

  it('takes a variant, a small size and full width', () => {
    const wrapper = mount(UiButton, { props: { variant: 'danger', size: 'sm', block: true } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['ui-btn--danger', 'ui-btn--sm', 'ui-btn--block']))
  })

  it('is disabled and busy while loading, and sends no click', async () => {
    const wrapper = mount(UiButton, { props: { loading: true }, slots: { default: 'Speichern' } })
    expect(wrapper.attributes('disabled')).toBeDefined()
    expect(wrapper.attributes('aria-busy')).toBe('true')
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('emits click when enabled', async () => {
    const wrapper = mount(UiButton, { props: { variant: 'primary' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })
})
