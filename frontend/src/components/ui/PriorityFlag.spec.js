import { mount } from '@vue/test-utils'
import PriorityFlag from './PriorityFlag.vue'

// FE3 (T20, T58): the priority traffic light with a flag
describe('PriorityFlag', () => {
  it('shows the label in the priority color', () => {
    const wrapper = mount(PriorityFlag, { props: { priority: 3 } })
    expect(wrapper.text()).toBe('Hoch')
    expect(wrapper.classes()).toContain('prio-high')
    expect(wrapper.find('svg').exists()).toBe(true)
  })

  it('shows nothing for a missing or unknown priority', () => {
    expect(mount(PriorityFlag, { props: { priority: 0 } }).html()).toBe('<!--v-if-->')
  })

  it('keeps a name without the visible label', () => {
    const wrapper = mount(PriorityFlag, { props: { priority: 4, hideLabel: true } })
    expect(wrapper.text()).toBe('')
    expect(wrapper.attributes('aria-label')).toBe('Priorität: Dringend')
    expect(wrapper.attributes('role')).toBe('img')
  })
})
