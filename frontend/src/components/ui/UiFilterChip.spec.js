import { mount } from '@vue/test-utils'
import UiFilterChip from './UiFilterChip.vue'

describe('UiFilterChip', () => {
  it('is a toggle with aria-pressed when it has a pressed state', () => {
    const wrapper = mount(UiFilterChip, { props: { pressed: true }, slots: { default: 'Meine Aufgaben' } })
    expect(wrapper.attributes('aria-pressed')).toBe('true')
    expect(wrapper.classes()).toContain('is-on')
  })

  it('opens a menu instead when it is a menu chip', () => {
    const wrapper = mount(UiFilterChip, { props: { menu: true }, slots: { default: 'Priorität' } })
    expect(wrapper.attributes('aria-haspopup')).toBe('menu')
    expect(wrapper.attributes('aria-pressed')).toBeUndefined()
  })

  it('emits click', async () => {
    const wrapper = mount(UiFilterChip, { props: { pressed: false } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })
})
