import { describe, it, expect, afterEach } from 'vitest'
import { mount, config } from '@vue/test-utils'
import TemplateForm from './TemplateForm.vue'

config.global.stubs = { ...config.global.stubs, teleport: true }

// T110 (M18, decision H2): a template is a name and a description; the
// default_* fields were never columns and are gone. #147 FE13: a UiDialog
describe('TemplateForm', () => {
  afterEach(() => { document.body.innerHTML = '' })

  it('saves only name and description', async () => {
    const wrapper = mount(TemplateForm, { props: { template: null }, attachTo: document.body })

    expect(wrapper.find('#default_priority_id').exists()).toBe(false)
    await wrapper.find('#name').setValue('Hausübung')
    await wrapper.find('#description').setValue('Kapitel lesen')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.emitted('save')[0][0]).toEqual({ name: 'Hausübung', description: 'Kapitel lesen' })
  })

  it('asks for a name and keeps the id of an edited template', async () => {
    const wrapper = mount(TemplateForm, { props: { template: { template_id: 4, name: 'Alt', description: '' } }, attachTo: document.body })
    await wrapper.find('#name').setValue('')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.text()).toContain('Bitte gib der Vorlage einen Namen.')
    await wrapper.find('#name').setValue('Neu')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('save')[0][0]).toEqual({ name: 'Neu', description: '', template_id: 4 })
  })
})
