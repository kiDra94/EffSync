import { mount } from '@vue/test-utils'
import DeadlineField from './DeadlineField.vue'

// #147 FE10: the deadline as date and time (decision K5: local time) with the
// live hint of P3 (08_…:282, F10): how much time is left
describe('DeadlineField', () => {
  const now = new Date(2026, 10, 19, 10, 0)
  const mountIt = (modelValue) => mount(DeadlineField, { props: { modelValue, now, id: 'deadline' } })

  it.each([
    ['2026-11-21T14:00', 'noch 2 Tage, 4 Std.'],
    ['2026-11-19T13:30', 'noch 3 Std., 30 Min.'],
  ])('says how much time is left until %s (P3)', (value, hint) => {
    const field = mountIt(value)
    expect(field.find('.deadline-field__hint').text()).toBe(hint)
    expect(field.find('.deadline-field__hint').classes()).not.toContain('is-past')
  })

  it('turns red for a deadline in the past', () => {
    const hint = mountIt('2026-11-18T10:00').find('.deadline-field__hint')
    expect(hint.text()).toBe('liegt 1 Tag in der Vergangenheit')
    expect(hint.classes()).toContain('is-past')
  })

  it('splits the value into date and time and joins them again', async () => {
    const field = mountIt('2026-11-21T14:00')
    expect(field.find('input[type="date"]').element.value).toBe('2026-11-21')
    expect(field.find('input[type="time"]').element.value).toBe('14:00')
    await field.find('input[type="time"]').setValue('08:15')
    expect(field.emitted('update:modelValue').at(-1)).toEqual(['2026-11-21T08:15'])
    await field.find('input[type="time"]').setValue('')
    // a date without a time: the form asks for it
    expect(field.emitted('update:modelValue').at(-1)).toEqual(['2026-11-21'])
  })

  // FE10 review: a time typed before the date is kept, not dropped
  it('keeps a time entered before the date', async () => {
    const field = mount(DeadlineField, { props: { modelValue: '', now, id: 'deadline', 'onUpdate:modelValue': (v) => field.setProps({ modelValue: v }) } })
    await field.find('input[type="time"]').setValue('14:00')
    expect(field.find('input[type="time"]').element.value).toBe('14:00')
    await field.find('#deadline').setValue('2026-11-21')
    expect(field.props('modelValue')).toBe('2026-11-21T14:00')
  })

  it('labels both inputs and shows no hint without a full value', () => {
    const field = mountIt('')
    expect(field.find('input[type="date"]').attributes('id')).toBe('deadline')
    expect(field.find('input[type="time"]').attributes('aria-label')).toBe('Uhrzeit')
    expect(field.find('.deadline-field__hint').exists()).toBe(false)
  })
})
