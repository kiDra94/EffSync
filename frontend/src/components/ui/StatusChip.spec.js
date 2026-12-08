import { mount } from '@vue/test-utils'
import StatusChip from './StatusChip.vue'

// FE3 (decision I1): one label and color per status
describe('StatusChip', () => {
  it('shows the label with its tone', () => {
    const wrapper = mount(StatusChip, { props: { status: 'IN_REVIEW' } })
    expect(wrapper.text()).toBe('In Prüfung')
    expect(wrapper.classes()).toContain('tone-review')
  })

  it('shows Offen for an unknown status', () => {
    expect(mount(StatusChip, { props: { status: 'X' } }).text()).toBe('Offen')
  })
})
