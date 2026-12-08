import { mount } from '@vue/test-utils'
import DueChip from './DueChip.vue'

// FE3 (P2): the urgency chip
describe('DueChip', () => {
  const now = new Date(2026, 10, 17, 14, 0)

  it('renders nothing when no chip is needed', () => {
    expect(mount(DueChip, { props: { deadline: null, now } }).html()).toBe('<!--v-if-->')
    expect(mount(DueChip, { props: { deadline: new Date(2026, 11, 30), now } }).html()).toBe('<!--v-if-->')
  })

  it('shows the text with its tone and icon', () => {
    const wrapper = mount(DueChip, { props: { deadline: new Date(2026, 10, 13, 12), now } })
    expect(wrapper.text()).toBe('Überfällig seit 4 Tagen')
    expect(wrapper.classes()).toContain('tone-overdue')
    expect(wrapper.find('svg').exists()).toBe(true)
  })

  it('follows the clock while it stays open', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 17, 23, 50))
    const wrapper = mount(DueChip, { props: { deadline: new Date(2026, 10, 17, 23, 55) } })
    expect(wrapper.text()).toBe('heute fällig')
    await vi.advanceTimersByTimeAsync(6 * 60 * 1000)
    expect(wrapper.text()).toBe('seit heute überfällig')
    // and after midnight the overdue days count on
    await vi.advanceTimersByTimeAsync(10 * 60 * 1000)
    expect(wrapper.text()).toBe('Überfällig seit 1 Tag')
    wrapper.unmount()
    vi.useRealTimers()
  })

  it('is amber a few days ahead', () => {
    const wrapper = mount(DueChip, { props: { deadline: new Date(2026, 10, 20, 23, 59), now } })
    expect(wrapper.text()).toBe('in 3 Tagen')
    expect(wrapper.classes()).toContain('tone-soon')
  })
})
