import { mount, flushPromises, config } from '@vue/test-utils'
import GradeModal from './GradeModal.vue'
import { useDocumentStore } from '@/stores/entities/documentStore'

config.global.stubs = { ...config.global.stubs, teleport: true }

// UC-13, T74: a teacher grades a task's submission from the board's menu; #147 FE10
describe('GradeModal', () => {
  const docs = [
    { document_id: 1, name: 'abgabe.pdf', mime_type: 'application/pdf', linked_task_ids: [7] },
    { document_id: 2, name: 'fremd.pdf', mime_type: 'application/pdf', linked_task_ids: [8] },
  ]
  let store
  const mountIt = async (list = docs) => {
    store = useDocumentStore()
    vi.spyOn(store, 'fetchDocuments').mockResolvedValue(list)
    const wrapper = mount(GradeModal, { props: { task: { task_id: 7, title: 'Referat' } }, attachTo: document.body })
    await flushPromises()
    return wrapper
  }
  afterEach(() => { document.body.innerHTML = '' })

  // the API names the linked tasks in linked_task_ids (task_documents never came)
  it("offers the task's submissions only", async () => {
    const wrapper = await mountIt()
    // #153 FG2 (G5): the server filters by the task
    expect(store.fetchDocuments).toHaveBeenCalledWith({ taskId: 7 })
    expect(wrapper.findAll('#document-select option').map((o) => o.text())).toEqual(['abgabe.pdf'])
  })

  it('saves a grade and feedback and closes', async () => {
    vi.useFakeTimers()
    const wrapper = await mountIt()
    const grade = vi.spyOn(store, 'gradeDocument').mockResolvedValue({})
    const save = () => wrapper.find('[data-test="save-grade"]')
    expect(save().attributes('disabled')).toBeDefined()
    await wrapper.find('#grade').setValue('2')
    await wrapper.find('#feedback').setValue('Gut gegliedert')
    await save().trigger('click')
    await flushPromises()
    expect(grade).toHaveBeenCalledWith(1, { grade: '2', feedback: 'Gut gegliedert' })
    expect(wrapper.find('[role="status"]').text()).toContain('Bewertet')
    vi.advanceTimersByTime(1000)
    expect(wrapper.emitted('saved')).toHaveLength(1)
    expect(wrapper.emitted('close')).toHaveLength(1)
    vi.useRealTimers()
  })

  // FE10 review: no second grade while it closes, no late close after leaving
  it('sends the grade once and closes no later dialog', async () => {
    vi.useFakeTimers()
    const wrapper = await mountIt()
    const grade = vi.spyOn(store, 'gradeDocument').mockResolvedValue({})
    await wrapper.find('#grade').setValue('1')
    await wrapper.find('[data-test="save-grade"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-test="save-grade"]').attributes('disabled')).toBeDefined()
    await wrapper.find('[data-test="save-grade"]').trigger('click')
    await flushPromises()
    expect(grade).toHaveBeenCalledTimes(1)
    wrapper.unmount()
    vi.advanceTimersByTime(1000)
    expect(wrapper.emitted('close')).toBeUndefined()
    vi.useRealTimers()
  })

  it('says when nobody has submitted yet', async () => {
    const wrapper = await mountIt([])
    expect(wrapper.text()).toContain('Noch keine Abgabe zu dieser Aufgabe.')
  })
})
