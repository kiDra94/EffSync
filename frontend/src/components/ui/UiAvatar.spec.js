import { mount } from '@vue/test-utils'
import UiAvatar from './UiAvatar.vue'

// FE3: the round avatar; picture or initials come from UserAvatar
describe('UiAvatar', () => {
  it('shows initials in one of six colors, the same for the same name', () => {
    const a = mount(UiAvatar, { props: { name: 'Felix Fuchs' } })
    const b = mount(UiAvatar, { props: { name: 'Felix Fuchs' } })
    expect(a.text()).toBe('FF')
    expect(a.classes().find((c) => c.startsWith('tone-'))).toMatch(/^tone-[1-6]$/)
    expect(a.classes()).toEqual(b.classes())
  })

  it('takes a size and names the person', () => {
    const wrapper = mount(UiAvatar, { props: { name: 'Anna Lehrerin', size: 'sm' } })
    expect(wrapper.classes()).toContain('ui-avatar--sm')
    expect(wrapper.attributes('title')).toBe('Anna Lehrerin')
  })
})
