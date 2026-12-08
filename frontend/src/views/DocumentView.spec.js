import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises, config } from '@vue/test-utils'
import { reactive } from 'vue'

const documentStore = vi.hoisted(() => ({
  fetchDocuments: vi.fn(), uploadDocument: vi.fn(), renameDocument: vi.fn(), gradeDocument: vi.fn(),
  deleteDocument: vi.fn(), fetchDocumentBinary: vi.fn(),
}))
vi.mock('@/stores/entities/documentStore', () => ({ useDocumentStore: () => documentStore }))
vi.mock('@/stores/entities/taskStore', () => ({ useTaskStore: () => ({ tasks: [{ task_id: 4, title: 'Referat', assigned_to: 7 }], getTasks: vi.fn() }) }))
const auth = vi.hoisted(() => ({ userRole: 'student', userId: 7 }))
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => auth }))
vi.mock('vue-router', () => ({ useRoute: () => ({ query: {} }) }))

import DocumentView from './DocumentView.vue'

config.global.stubs = { ...config.global.stubs, teleport: true }

// UC-13, UC-23, T08, T73, T74; #147 FE13: upload area, list and grading
describe('DocumentView', () => {
  const own = { document_id: 1, name: 'abgabe.pdf', mime_type: 'application/pdf', file_size: 2048, created_at: '2026-11-18T09:00:00Z',
    uploader: { full_name: 'Felix Fuchs', role: 'student' }, permissions: { can_edit: true, can_delete: true, can_grade: false } }
  const mountIt = async (docs = [own]) => {
    documentStore.fetchDocuments.mockResolvedValue(docs)
    const wrapper = mount(DocumentView, { attachTo: document.body })
    await flushPromises()
    return wrapper
  }
  const pick = async (wrapper, file) => {
    const input = wrapper.find('input[type="file"]')
    Object.defineProperty(input.element, 'files', { value: [file], configurable: true })
    await input.trigger('change')
    await flushPromises()
  }
  beforeEach(() => { vi.clearAllMocks(); Object.assign(auth, reactive({ userRole: 'student', userId: 7 })) })
  afterEach(() => { document.body.innerHTML = '' })

  it('says how to start when a student has no documents yet', async () => {
    const wrapper = await mountIt([])
    expect(wrapper.find('.ui-empty').text()).toContain('Noch keine Dokumente.')
    expect(wrapper.find('.ui-empty').text()).toContain('Lade deine erste Datei hoch')
  })

  it("tells a teacher that nobody has uploaded yet", async () => {
    auth.userRole = 'teacher'
    const wrapper = await mountIt([])
    expect(wrapper.find('.ui-empty').text()).toContain('Noch niemand hat ein Dokument hochgeladen.')
  })

  // T08: 25 MB per file, checked before the upload
  it('refuses a file over 25 MB with its message', async () => {
    const wrapper = await mountIt()
    const big = { name: 'video.pdf', size: 26 * 1024 * 1024 }
    await pick(wrapper, big)
    expect(wrapper.find('[role="alert"]').text()).toBe('Datei überschreitet das Limit von 25 MB.')
    expect(documentStore.uploadDocument).not.toHaveBeenCalled()
  })

  it('uploads a file, linked to the chosen task, and lists it first', async () => {
    documentStore.uploadDocument.mockResolvedValue({ ...own, document_id: 2, name: 'neu.pdf' })
    const wrapper = await mountIt()
    await wrapper.find('#document-task-select').setValue('4')
    await pick(wrapper, { name: 'neu.pdf', size: 1000 })
    expect(documentStore.uploadDocument).toHaveBeenCalledWith(expect.objectContaining({ name: 'neu.pdf' }), '4')
    expect(wrapper.find('[role="status"]').text()).toBe('Dokument hochgeladen.')
    expect(wrapper.findAll('.doc-row__name').map((n) => n.text())).toEqual(['neu.pdf', 'abgabe.pdf'])
  })

  it('renames a document in place', async () => {
    documentStore.renameDocument.mockResolvedValue({ ...own, name: 'abgabe-final.pdf' })
    const wrapper = await mountIt()
    await wrapper.find('button[title="Umbenennen"]').trigger('click')
    await wrapper.find('.rename-input').setValue('abgabe-final.pdf')
    await wrapper.find('.rename-input').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(documentStore.renameDocument).toHaveBeenCalledWith(1, 'abgabe-final.pdf')
    expect(wrapper.find('.doc-row__name').text()).toBe('abgabe-final.pdf')
  })

  it('asks before it deletes a document', async () => {
    documentStore.deleteDocument.mockResolvedValue({})
    const wrapper = await mountIt()
    await wrapper.find('button[title="Löschen"]').trigger('click')
    expect(wrapper.find('[role="dialog"]').text()).toContain('abgabe.pdf')
    expect(documentStore.deleteDocument).not.toHaveBeenCalled()
    await wrapper.find('[data-test="confirm-delete"]').trigger('click')
    await flushPromises()
    expect(documentStore.deleteDocument).toHaveBeenCalledWith(1)
    expect(wrapper.find('.ui-empty').exists()).toBe(true)
  })

  // T74: a teacher grades a student's document
  it('lets a teacher grade a document and shows the grade', async () => {
    auth.userRole = 'teacher'
    const doc = { ...own, permissions: { can_grade: true } }
    documentStore.gradeDocument.mockResolvedValue({ ...doc, grade: '1', feedback: 'Sehr gut' })
    const wrapper = await mountIt([doc])
    await wrapper.find('button[title="Bewerten"]').trigger('click')
    await wrapper.find('#document-grade').setValue('1')
    await wrapper.find('#document-feedback').setValue('Sehr gut')
    await wrapper.find('[data-test="save-grade"]').trigger('click')
    await flushPromises()
    expect(documentStore.gradeDocument).toHaveBeenCalledWith(1, { grade: '1', feedback: 'Sehr gut' })
    expect(wrapper.find('.doc-row').text()).toContain('Note: 1')
    expect(wrapper.find('.grade-feedback').text()).toBe('Sehr gut')
  })

  // FE13 review: rename keeps its editor on failure and refuses an empty name
  it('keeps the rename editor when renaming fails and refuses an empty name', async () => {
    documentStore.renameDocument.mockRejectedValue({ response: { data: { message: 'Name ungültig' } } })
    const wrapper = await mountIt()
    await wrapper.find('button[title="Umbenennen"]').trigger('click')
    await wrapper.find('.rename-input').setValue('   ')
    await wrapper.find('.rename-input').trigger('keydown', { key: 'Enter' })
    expect(wrapper.find('.doc-row__rename [role="alert"]').text()).toBe('Der Name darf nicht leer sein.')
    expect(documentStore.renameDocument).not.toHaveBeenCalled()
    await wrapper.find('.rename-input').setValue('neu.pdf')
    await wrapper.find('.rename-input').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(wrapper.find('.rename-input').element.value).toBe('neu.pdf')
    expect(wrapper.find('.doc-row__rename [role="alert"]').text()).toBe('Name ungültig')
  })

  it('keeps the delete question open with the error when deleting fails', async () => {
    documentStore.deleteDocument.mockRejectedValue({ response: { data: { message: 'Nur Admins' } } })
    const wrapper = await mountIt()
    await wrapper.find('button[title="Löschen"]').trigger('click')
    await wrapper.find('[data-test="confirm-delete"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[role="dialog"] [role="alert"]').text()).toBe('Nur Admins')
  })

  it('shows a grading error inside the grade dialog and names the linked task', async () => {
    auth.userRole = 'teacher'
    const doc = { ...own, permissions: { can_grade: true } }
    documentStore.gradeDocument.mockRejectedValue({ response: { data: { message: 'Schon bewertet' } } })
    const wrapper = await mountIt([doc])
    await wrapper.find('#document-task-select').setValue('4')
    expect(wrapper.text()).toContain('Der Upload wird mit „Referat“ verknüpft.')
    await wrapper.find('button[title="Bewerten"]').trigger('click')
    await wrapper.find('#document-grade').setValue('1')
    await wrapper.find('[data-test="save-grade"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[role="dialog"] [role="alert"]').text()).toBe('Schon bewertet')
  })

  // #147 follow-up: search, task, grade state and sort order, in the browser
  describe('filters', () => {
    const docs = [
      { ...own, document_id: 1, name: 'Referat.pdf', created_at: '2026-11-10T08:00:00Z', linked_task_ids: [4], is_gradeable: true, grade: '2' },
      { ...own, document_id: 2, name: 'abgabe.docx', created_at: '2026-11-12T08:00:00Z', linked_task_ids: [4], is_gradeable: true },
      { ...own, document_id: 3, name: 'Notizen.txt', created_at: '2026-11-11T08:00:00Z', linked_task_ids: [] },
    ]
    const names = (wrapper) => wrapper.findAll('.doc-row .doc-row__name').map((n) => n.text())
    const select = (wrapper, label) => wrapper.findAll('.doc-filters .ui-field').find((f) => f.find('label').text() === label).find('select')

    it('narrows the list by search, task and grade, and names the task', async () => {
      const wrapper = await mountIt(docs)
      expect(names(wrapper)).toHaveLength(3)

      await wrapper.find('.doc-filters input[type="search"]').setValue('notiz')
      expect(names(wrapper)).toHaveLength(1)
      await wrapper.find('.doc-filters input[type="search"]').setValue('')

      const task = select(wrapper, 'Aufgabe')
      expect(task.findAll('option').map((o) => o.text())).toEqual(['Alle Aufgaben', 'Ohne Aufgabe', 'Referat'])
      await task.setValue('2')
      expect(names(wrapper)).toHaveLength(2)

      await select(wrapper, 'Bewertung').setValue('2')
      expect(names(wrapper)).toHaveLength(1)
    })

    // follow-up review: a new upload the filters would hide clears them
    it('clears the filters when they would hide a new upload', async () => {
      documentStore.uploadDocument.mockResolvedValue({ ...own, document_id: 9, name: 'neu.pdf', created_at: '2026-11-20T08:00:00Z', linked_task_ids: [] })
      const wrapper = await mountIt(docs)
      await wrapper.find('.doc-filters input[type="search"]').setValue('Referat')
      await pick(wrapper, new File(['x'], 'neu.pdf', { type: 'application/pdf' }))

      expect(names(wrapper)).toContain('neu.pdf')
      expect(wrapper.find('.doc-filters input[type="search"]').element.value).toBe('')
    })

    it('falls back to all tasks when the filtered task has no documents left', async () => {
      documentStore.deleteDocument.mockResolvedValue({})
      const one = [{ ...docs[0], linked_task_ids: [4] }, { ...docs[2] }]
      const wrapper = await mountIt(one)
      await select(wrapper, 'Aufgabe').setValue('2')
      expect(names(wrapper)).toEqual(['Referat.pdf'])

      await wrapper.findAll('button').find((b) => b.attributes('aria-label') === 'Referat.pdf löschen').trigger('click')
      await flushPromises()
      await wrapper.find('[data-test="confirm-delete"]').trigger('click')
      await flushPromises()

      expect(names(wrapper)).toEqual(['Notizen.txt'])
    })

    it('says when nothing matches and resets the filters', async () => {
      const wrapper = await mountIt(docs)
      await wrapper.find('.doc-filters input[type="search"]').setValue('gibt es nicht')
      expect(wrapper.find('.ui-empty').text()).toContain('Kein Dokument passt')

      await wrapper.findAll('button').find((b) => b.text() === 'Filter zurücksetzen').trigger('click')
      expect(names(wrapper)).toHaveLength(3)
    })
  })
})
