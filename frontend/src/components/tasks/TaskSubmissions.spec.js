import { mount, flushPromises } from '@vue/test-utils'
import TaskSubmissions from './TaskSubmissions.vue'
import { useDocumentStore } from '@/stores/entities/documentStore'

// #147 FE9 (frame 6-2; UC-13, UC-23): the task's submissions in its detail panel
describe('TaskSubmissions', () => {
  const docs = [
    { document_id: 1, name: 'abgabe-felix.pdf', linked_task_ids: [7], uploader: { full_name: 'Felix Fuchs' }, created_at: '2026-11-16T10:00:00Z', grade: '2', permissions: { can_grade: true } },
    { document_id: 2, name: 'abgabe-laura.pdf', linked_task_ids: [7], uploader: { full_name: 'Laura Gruber' }, created_at: '2026-11-17T10:00:00Z', permissions: { can_grade: true } },
    { document_id: 3, name: 'andere.pdf', linked_task_ids: [8], uploader: { full_name: 'Felix Fuchs' }, permissions: {} },
  ]
  let store
  const mountAs = async (role, list = docs) => {
    store = useDocumentStore()
    vi.spyOn(store, 'fetchDocuments').mockResolvedValue(list)
    const wrapper = mount(TaskSubmissions, { props: { taskId: 7, role }, attachTo: document.body })
    await flushPromises()
    return wrapper
  }
  afterEach(() => { document.body.innerHTML = '' })

  it("lists only this task's submissions", async () => {
    const wrapper = await mountAs('teacher')
    // #153 FG2 (G5): the server filters by the task
    expect(store.fetchDocuments).toHaveBeenCalledWith({ taskId: 7 })
    expect(wrapper.findAll('.submission__name').map((n) => n.text())).toEqual(['abgabe-felix.pdf', 'abgabe-laura.pdf'])
    expect(wrapper.emitted('count')).toEqual([[2]])
  })

  it('shows a teacher the grade or "Bewerten", which opens the grading', async () => {
    const wrapper = await mountAs('teacher')
    const rows = wrapper.findAll('.submission')
    expect(rows[0].find('.submission__grade').text()).toContain('2')
    expect(wrapper.find('[data-test="upload"]').exists()).toBe(false)
    await rows[1].find('[data-test="grade"]').trigger('click')
    expect(wrapper.findComponent({ name: 'DocumentGradeDialog' }).props('document')).toMatchObject({ document_id: 2 })
  })

  it('lets a student upload a submission to this task', async () => {
    const wrapper = await mountAs('student', [docs[0]])
    const upload = vi.spyOn(store, 'uploadDocument').mockResolvedValue({ document_id: 9 })
    const input = wrapper.find('input[type="file"]')
    Object.defineProperty(input.element, 'files', { value: [new File(['x'], 'mein.pdf', { type: 'application/pdf' })] })
    await input.trigger('change')
    await flushPromises()
    expect(upload).toHaveBeenCalledWith(expect.objectContaining({ name: 'mein.pdf' }), 7)
    expect(wrapper.find('[data-test="grade"]').exists()).toBe(false)
  })

  it('refuses a file over 25 MB before sending it', async () => {
    const wrapper = await mountAs('student', [])
    const upload = vi.spyOn(store, 'uploadDocument')
    const input = wrapper.find('input[type="file"]')
    const big = new File(['x'], 'riesig.pdf', { type: 'application/pdf' })
    Object.defineProperty(big, 'size', { value: 25 * 1024 * 1024 + 1 })
    Object.defineProperty(input.element, 'files', { value: [big] })
    await input.trigger('change')
    expect(upload).not.toHaveBeenCalled()
    expect(wrapper.find('[role="alert"]').text()).toBe('Datei überschreitet das Limit von 25 MB.')
    expect(wrapper.text()).toContain('Noch keine Abgaben.')
  })
})
