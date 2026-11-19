import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { reactive } from 'vue'

const settings = reactive({ calendar: {}, calendarSaveError: '', setCalendar: vi.fn() })
vi.mock('@/stores/settingsStore', () => ({ useSettingsStore: () => settings }))

import CalendarSettings from './CalendarSettings.vue'

const switchOf = (wrapper, label) => wrapper.findAll('.ui-toggle').find((t) => t.text().includes(label)).find('[role="switch"]')

// #147 FE16 (decision K15): the calendar's settings, stored on the server
describe('CalendarSettings', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    settings.calendar = { calendar_hide_completed: false, calendar_only_mine: true, calendar_show_lessons: true, calendar_day_start: 7 }
    settings.calendarSaveError = ''
  })

  it('shows the stored settings', () => {
    const wrapper = mount(CalendarSettings)
    expect(switchOf(wrapper, 'Erledigte Aufgaben ausblenden').attributes('aria-checked')).toBe('false')
    expect(switchOf(wrapper, 'Nur meine Aufgaben').attributes('aria-checked')).toBe('true')
    expect(switchOf(wrapper, 'Stunden anzeigen').attributes('aria-checked')).toBe('true')
    expect(wrapper.find('select').element.value).toBe('7')
    expect(wrapper.findAll('option').map((o) => o.text())).toContain('12:00')
  })

  it('saves a switch and the start hour', async () => {
    const wrapper = mount(CalendarSettings)
    await switchOf(wrapper, 'Erledigte Aufgaben ausblenden').trigger('click')
    expect(settings.setCalendar).toHaveBeenCalledWith({ calendar_hide_completed: true })

    await wrapper.find('select').setValue('9')
    expect(settings.setCalendar).toHaveBeenCalledWith({ calendar_day_start: 9 })
  })

  it('says when a change was not saved', () => {
    settings.calendarSaveError = 'settings.calendar.saveError'
    const wrapper = mount(CalendarSettings)
    expect(wrapper.find('[role="alert"]').text()).toContain('nicht gespeichert')
  })
})
