import { describe, it, expect, afterEach } from 'vitest'
import { mount, config } from '@vue/test-utils'
import DocumentGradeDialog from './DocumentGradeDialog.vue'

config.global.stubs = { ...config.global.stubs, teleport: true }

// a teacher grades a document (Definition of done: out of DocumentView); #147 FE13: a UiDialog
describe('DocumentGradeDialog', () => {
  const mountIt = (props) => mount(DocumentGradeDialog, { props: { document: { document_id: 5, name: 'abgabe.pdf', grade: '3', feedback: '' }, ...props }, attachTo: document.body })
  afterEach(() => { document.body.innerHTML = '' })

  it("starts from the document's grade and hands over what was entered", async () => {
    const wrapper = mountIt()
    expect(wrapper.find('h2').text()).toBe('Dokument bewerten')
    expect(wrapper.find('.grade-dialog__name').text()).toBe('abgabe.pdf')
    expect(wrapper.find('#document-grade').element.value).toBe('3')
    await wrapper.find('#document-grade').setValue(' 2 ')
    await wrapper.find('#document-feedback').setValue('Quellen fehlen.')
    await wrapper.find('[data-test="save-grade"]').trigger('click')
    expect(wrapper.emitted('save')).toEqual([[{ grade: '2', feedback: 'Quellen fehlen.' }]])
  })

  it('asks for a grade or feedback before saving', async () => {
    const wrapper = mountIt({ document: { document_id: 5, name: 'a.pdf' } })
    await wrapper.find('[data-test="save-grade"]').trigger('click')
    expect(wrapper.find('[role="alert"]').text()).toBe('Bitte trag eine Note oder ein Feedback ein.')
    expect(wrapper.emitted('save')).toBeUndefined()
  })

  it('closes on the cross and on Abbrechen', async () => {
    const wrapper = mountIt()
    await wrapper.find('.ui-dialog__head button').trigger('click')
    await wrapper.find('[data-test="cancel"]').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(2)
  })

  it('shows that it is saving', () => {
    const wrapper = mountIt({ saving: true })
    expect(wrapper.find('[data-test="save-grade"]').attributes('aria-busy')).toBe('true')
  })
})
