import { mount } from '@vue/test-utils'
import UiPanel from './UiPanel.vue'

describe('UiPanel', () => {
  it('is a section named by its heading', () => {
    const wrapper = mount(UiPanel, { props: { title: 'Demnächst fällig' }, slots: { default: '<p>x</p>', actions: '<a>Alle Aufgaben</a>' } })
    const heading = wrapper.find('h2')
    expect(heading.text()).toBe('Demnächst fällig')
    expect(wrapper.attributes('aria-labelledby')).toBe(heading.attributes('id'))
    expect(wrapper.text()).toContain('Alle Aufgaben')
  })

  it('takes another heading level', () => {
    expect(mount(UiPanel, { props: { title: 't', level: 3 } }).find('h3').exists()).toBe(true)
  })

  it('puts a title slot inside the heading, e.g. a link', () => {
    const wrapper = mount(UiPanel, { props: { title: 'Schnelle Notiz' }, slots: { title: '<a href="/notes">Schnelle Notiz</a>' } })
    expect(wrapper.find('h2 a').attributes('href')).toBe('/notes')
    expect(wrapper.find('h2').text()).toBe('Schnelle Notiz')
  })
})
