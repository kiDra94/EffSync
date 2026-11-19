import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import UiTabs from './UiTabs.vue'

// #147 FE15: a tablist with a roving tabindex, the arrows, Home and End
describe('UiTabs', () => {
  const tabs = [{ id: 'a', label: 'Konten' }, { id: 'b', label: 'Rollen & Rechte' }, { id: 'c', label: 'System' }]
  const mountIt = () => mount(UiTabs, {
    props: { tabs, modelValue: 'a', label: 'Bereiche', idPrefix: 'admin', 'onUpdate:modelValue': (v) => wrapper.setProps({ modelValue: v }) },
    attachTo: document.body,
  })
  let wrapper

  it('selects by click and by keyboard and names the panel', async () => {
    wrapper = mountIt()
    const buttons = () => wrapper.findAll('[role="tab"]')
    expect(buttons().map((b) => b.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
    expect(buttons()[0].attributes('aria-controls')).toBe('admin-panel')
    await buttons()[2].trigger('click')
    expect(wrapper.props('modelValue')).toBe('c')
    await buttons()[2].trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.props('modelValue')).toBe('a')
    await buttons()[0].trigger('keydown', { key: 'ArrowLeft' })
    expect(wrapper.props('modelValue')).toBe('c')
    await buttons()[2].trigger('keydown', { key: 'Home' })
    expect(wrapper.props('modelValue')).toBe('a')
    expect(document.activeElement).toBe(buttons()[0].element)
    wrapper.unmount()
  })

  // #147 FE16: a count beside a tab's name (the unread notifications)
  it('shows a count beside a tab and names it', async () => {
    const wrapper = mount(UiTabs, { props: { tabs: [{ id: 'a', label: 'Alle' }, { id: 'b', label: 'Neu', count: 3, countLabel: '3 ungelesen' }], modelValue: 'a', label: 'X', idPrefix: 'x' } })
    const tab = wrapper.find('[data-tab="b"]')
    expect(tab.find('.ui-tabs__count').text()).toBe('3')
    expect(tab.find('.visually-hidden').text()).toContain('3 ungelesen')
    expect(wrapper.find('[data-tab="a"] .ui-tabs__count').exists()).toBe(false)
  })
})
