import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { reactive } from 'vue'

vi.mock('@/stores/authStore', () => ({ useAuthStore: () => reactive({ userId: 5 }) }))

import SettingsView from './SettingsView.vue'

const stubs = {
  GeneralSettings: { name: 'GeneralSettings', template: '<div />' },
  CalendarSettings: { name: 'CalendarSettings', template: '<div />' },
  RouterLink: { name: 'RouterLink', props: ['to'], template: '<a><slot /></a>' },
}

// #147 FE16: the settings page holds the app's look and the calendar; the
// account's security and notifications live in the profile
describe('SettingsView', () => {
  it('shows the general and the calendar settings and points to the profile', () => {
    const wrapper = mount(SettingsView, { global: { stubs } })
    expect(wrapper.find('h1').text()).toBe('Einstellungen')
    expect(wrapper.findComponent({ name: 'GeneralSettings' }).exists()).toBe(true)
    expect(wrapper.findComponent({ name: 'CalendarSettings' }).exists()).toBe(true)
    const link = wrapper.findComponent({ name: 'RouterLink' })
    expect(link.props('to')).toEqual({ name: 'UserProfile', params: { id: 5 }, query: { tab: 'security' } })
  })
})
