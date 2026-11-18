import { mount } from '@vue/test-utils'
import UiProgress from './UiProgress.vue'

// FE3 (C6: axe aria-progressbar-name): a progress bar with a name
describe('UiProgress', () => {
  it('is a named progressbar with the value', () => {
    const wrapper = mount(UiProgress, { props: { value: 60, label: 'Fortschritt' } })
    expect(wrapper.attributes('role')).toBe('progressbar')
    expect(wrapper.attributes('aria-label')).toBe('Fortschritt')
    expect(wrapper.attributes('aria-valuenow')).toBe('60')
    expect(wrapper.find('.ui-progress__fill').attributes('style')).toContain('width: 60%')
  })

  it('keeps the value between 0 and 100 and turns green when done', () => {
    expect(mount(UiProgress, { props: { value: 140, label: 'x' } }).attributes('aria-valuenow')).toBe('100')
    expect(mount(UiProgress, { props: { value: -5, label: 'x' } }).attributes('aria-valuenow')).toBe('0')
    expect(mount(UiProgress, { props: { value: 100, label: 'x' } }).classes()).toContain('is-done')
  })
})
