import { mount } from '@vue/test-utils'
import UiPasswordInput from './UiPasswordInput.vue'

// #147 FE6 (frames 9-2, 8-2): a password field whose text can be shown
describe('UiPasswordInput', () => {
  it('hides the password until the eye button shows it, and says what it does', async () => {
    const wrapper = mount(UiPasswordInput, { props: { modelValue: 'geheim123', id: 'pw' } })
    const input = wrapper.find('input')
    const eye = wrapper.find('button')
    expect(input.attributes('type')).toBe('password')
    expect(eye.attributes('aria-label')).toBe('Passwort anzeigen')
    expect(eye.attributes('aria-pressed')).toBe('false')
    expect(eye.attributes('aria-controls')).toBe('pw')

    await eye.trigger('click')
    expect(input.attributes('type')).toBe('text')
    expect(eye.attributes('aria-label')).toBe('Passwort verbergen')
    expect(eye.attributes('aria-pressed')).toBe('true')
  })

  it('passes the value and the field attributes through', async () => {
    const wrapper = mount(UiPasswordInput, { props: { modelValue: '' }, attrs: { autocomplete: 'current-password', required: '' } })
    await wrapper.find('input').setValue('abc')
    expect(wrapper.emitted('update:modelValue')[0]).toEqual(['abc'])
    expect(wrapper.find('input').attributes('autocomplete')).toBe('current-password')
    expect(wrapper.find('input').attributes('required')).toBeDefined()
  })

  it('puts class and style on the wrapper, everything else on the input (FE6 review)', () => {
    const wrapper = mount(UiPasswordInput, { attrs: { class: 'wide', style: 'grid-column: span 2', name: 'pw' } })
    expect(wrapper.classes()).toContain('wide')
    expect(wrapper.attributes('style')).toContain('grid-column')
    expect(wrapper.find('input').classes()).not.toContain('wide')
    expect(wrapper.find('input').attributes('name')).toBe('pw')
  })
})
