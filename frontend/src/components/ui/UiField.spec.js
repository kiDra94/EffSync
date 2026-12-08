import { mount } from '@vue/test-utils'
import UiField from './UiField.vue'
import UiInput from './UiInput.vue'

// FE3: label above, help and error below, wired by ids (C6, C10)
describe('UiField', () => {
  const mountField = (props) => mount(UiField, {
    props: { label: 'Titel', ...props },
    slots: { default: `<template #default="{ id, describedBy, invalid }"><UiInput :id="id" :described-by="describedBy" :invalid="invalid" model-value="" /></template>` },
    global: { components: { UiInput } },
  })

  it('connects the label to the control', () => {
    const wrapper = mountField({ id: 'title' })
    expect(wrapper.find('label').attributes('for')).toBe('title')
    expect(wrapper.find('input').attributes('id')).toBe('title')
  })

  it('makes an id when none is given', () => {
    const wrapper = mountField()
    const id = wrapper.find('input').attributes('id')
    expect(id).toBeTruthy()
    expect(wrapper.find('label').attributes('for')).toBe(id)
  })

  it('describes the control with help and error, and marks it invalid', () => {
    const wrapper = mountField({ id: 'deadline', help: 'Mit Uhrzeit', error: 'Bitte auch eine Uhrzeit angeben.' })
    const input = wrapper.find('input')
    expect(input.attributes('aria-describedby')).toBe('deadline-help deadline-error')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('#deadline-error').attributes('role')).toBe('alert')
    expect(wrapper.find('#deadline-error').text()).toContain('Bitte auch eine Uhrzeit angeben.')
  })
})
