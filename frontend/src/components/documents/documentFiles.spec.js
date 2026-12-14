import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  documentList,
  submissionsOf,
  fileProblem,
  isPreviewable,
  previewType,
  simpleType,
  formatBytes,
  uploaderRole,
  gradeSummary,
  fileNameFromResponse,
  openBlob,
  filterDocuments,
} from './documentFiles'

const file = (name, size = 1000) => ({ name, size })

// the documents page's file rules and labels (Definition of done: out of DocumentView)
describe('documentFiles', () => {
  // T08 (25 MB, the formats); #147 FE13: message keys, translated where shown
  it('accepts the allowed formats up to 25 MB', () => {
    expect(fileProblem(file('abgabe.PDF'))).toBe('')
    expect(fileProblem(null)).toBe('upload.chooseFile')
    expect(fileProblem(file('riesig.pdf', 25 * 1024 * 1024 + 1))).toBe('upload.tooLarge')
    expect(fileProblem(file('skript.exe'))).toBe('upload.badType')
  })

  it('opens images, text and PDFs in the browser', () => {
    expect(isPreviewable('application/pdf')).toBe(true)
    expect(isPreviewable('image/png')).toBe(true)
    expect(isPreviewable('text/plain; charset=utf-8')).toBe(true)
    expect(isPreviewable('application/vnd.ms-excel')).toBe(false)
  })

  // #174 SR4 (SECURITY_REVIEW.md Vuln 3): a blob: tab runs on the app's
  // origin, so HTML or SVG in one would run script as the reader
  it.each(['text/html', 'image/svg+xml', 'application/xhtml+xml', 'text/xml', 'text/javascript', '', undefined])(
    'never opens %s in the browser', (mime) => {
      expect(isPreviewable(mime)).toBe(false)
      expect(previewType(mime)).toBeNull()
    })

  it.each([
    ['application/pdf', 'application/pdf'],
    ['image/jpeg', 'image/jpeg'],
    ['IMAGE/PNG', 'image/png'],
    ['text/plain; charset=utf-8', 'text/plain'],
    ['text/markdown', 'text/plain'],
    ['text/csv', 'text/plain'],
  ])('opens %s as %s', (mime, type) => {
    expect(previewType(mime)).toBe(type)
  })

  it('names the file type as a message key', () => {
    expect(simpleType('application/pdf')).toBe('documents.kind.pdf')
    expect(simpleType('application/vnd.openxmlformats-officedocument.wordprocessingml.document')).toBe('documents.kind.text')
    expect(simpleType('text/csv')).toBe('documents.kind.sheet')
    expect(simpleType('image/png')).toBe('documents.kind.image')
    expect(simpleType('')).toBe('documents.kind.file')
  })

  it('formats sizes', () => {
    expect(formatBytes(0)).toBe('0 Bytes')
    expect(formatBytes(512)).toBe('512 Bytes')
    expect(formatBytes(1894)).toBe('1.85 KB')
  })

  it('names the uploader role and the grade as message keys', () => {
    expect(uploaderRole({ uploader: { role: 'Teacher' } })).toBe('role.teacher')
    expect(uploaderRole({})).toBe('documents.someone')
    expect(gradeSummary({ grade: '2' })).toEqual({ key: 'documents.grade.value', params: { grade: '2' }, tone: 'done' })
    expect(gradeSummary({ feedback: 'gut' })).toEqual({ key: 'documents.grade.feedback', params: {}, tone: 'done' })
    expect(gradeSummary({ is_gradeable: true })).toEqual({ key: 'documents.grade.open', params: {}, tone: 'soon' })
    expect(gradeSummary({})).toEqual({ key: 'documents.grade.none', params: {}, tone: 'todo' })
  })

  it('takes the file name from the download headers', () => {
    const response = (disposition) => ({ headers: { 'content-disposition': disposition } })
    expect(fileNameFromResponse(response("attachment; filename*=UTF-8''%C3%9Cbung.pdf"), 'x.pdf')).toBe('Übung.pdf')
    expect(fileNameFromResponse(response('attachment; filename="abgabe.pdf"'), 'x.pdf')).toBe('abgabe.pdf')
    expect(fileNameFromResponse({ headers: {} }, 'x.pdf')).toBe('x.pdf')
  })

  // review: with 'noopener' window.open always returns null, so every opened
  // file was downloaded as well
  describe('openBlob', () => {
    afterEach(() => vi.restoreAllMocks())

    const setUp = (opened) => {
      URL.createObjectURL = vi.fn(() => 'blob:file')
      URL.revokeObjectURL = vi.fn()
      const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
      vi.spyOn(window, 'open').mockReturnValue(opened)
      return click
    }

    const pdf = () => new Blob(['%PDF'], { type: 'application/pdf' })

    it('opens the file in a new tab without a download, cut off from this page', () => {
      const tab = { opener: window }
      const click = setUp(tab)

      expect(openBlob(pdf(), 'abgabe.pdf')).toBe(true)

      expect(window.open).toHaveBeenCalledWith('blob:file', '_blank')
      expect(tab.opener).toBeNull()
      expect(click).not.toHaveBeenCalled()
    })

    it('downloads the file when the tab is blocked', () => {
      const click = setUp(null)

      expect(openBlob(pdf(), 'abgabe.pdf')).toBe(false)

      expect(click).toHaveBeenCalledTimes(1)
    })

    // #174 SR4: HTML or SVG is downloaded, never opened on the app's origin
    it.each(['text/html', 'image/svg+xml', ''])('downloads a "%s" blob instead of opening it', (type) => {
      const click = setUp({ opener: window })

      expect(openBlob(new Blob(['<script>alert(1)</script>'], { type }), 'abgabe.txt')).toBe(false)

      expect(window.open).not.toHaveBeenCalled()
      expect(click).toHaveBeenCalledTimes(1)
      const saved = URL.createObjectURL.mock.calls[0][0]
      expect(saved.type).toBe(type)
    })

    it('opens text as plain text in a blob of its own', () => {
      setUp({ opener: window })
      const original = new Blob(['# Notizen'], { type: 'text/markdown; charset=utf-8' })

      expect(openBlob(original, 'notizen.md')).toBe(true)

      const opened = URL.createObjectURL.mock.calls[0][0]
      expect(opened).not.toBe(original)
      expect(opened.type).toBe('text/plain')
      expect(opened.size).toBe(original.size)
    })
  })

  // #147 FE9: the same check as a message key, for screens in both languages
  it('names the problem as a message key', async () => {
    const { fileProblem } = await import('./documentFiles')
    expect(fileProblem(null)).toBe('upload.chooseFile')
    expect(fileProblem(file('riesig.pdf', 25 * 1024 * 1024 + 1))).toBe('upload.tooLarge')
    expect(fileProblem(file('virus.exe', 10))).toBe('upload.badType')
    expect(fileProblem(file('abgabe.pdf', 10))).toBe('')
  })
})

// #147 FE10 review: one place for the answer's shape and the filter by task
describe('documentList and submissionsOf', () => {
  it('reads every answer shape and filters by the linked task', () => {
    const docs = [{ document_id: 1, linked_task_ids: [7] }, { document_id: 2, linked_task_ids: [8] }, { document_id: 3 }]
    for (const answer of [docs, { data: docs }, { data: { data: docs } }]) expect(documentList(answer)).toBe(docs)
    expect(documentList(null)).toEqual([])
    expect(submissionsOf(docs, 7).map((d) => d.document_id)).toEqual([1])
  })
})

// #147 follow-up: the documents page filters and sorts in the browser
describe('filterDocuments', () => {
  const docs = [
    { document_id: 1, name: 'Referat.pdf', created_at: '2026-11-10T08:00:00Z', file_size: 300, linked_task_ids: [4], is_gradeable: true, grade: '2' },
    { document_id: 2, name: 'abgabe.docx', created_at: '2026-11-12T08:00:00Z', file_size: 100, linked_task_ids: [4], is_gradeable: true },
    { document_id: 3, name: 'Notizen.txt', created_at: '2026-11-11T08:00:00Z', file_size: 200, linked_task_ids: [] },
  ]
  const ids = (list) => list.map((d) => d.document_id)
  const all = { query: '', task: 'all', grade: 'all', sort: 'newest' }

  it('sorts newest first by default, and by age, name or size', () => {
    expect(ids(filterDocuments(docs, all))).toEqual([2, 3, 1])
    expect(ids(filterDocuments(docs, { ...all, sort: 'oldest' }))).toEqual([1, 3, 2])
    expect(ids(filterDocuments(docs, { ...all, sort: 'name' }))).toEqual([2, 3, 1])
    expect(ids(filterDocuments(docs, { ...all, sort: 'size' }))).toEqual([1, 3, 2])
  })

  it('finds by name, ignoring case', () => {
    expect(ids(filterDocuments(docs, { ...all, query: 'REFER' }))).toEqual([1])
  })

  it('filters by task, or documents without one', () => {
    expect(ids(filterDocuments(docs, { ...all, task: 4 }))).toEqual([2, 1])
    expect(ids(filterDocuments(docs, { ...all, task: 'none' }))).toEqual([3])
  })

  it('filters graded and still open submissions', () => {
    expect(ids(filterDocuments(docs, { ...all, grade: 'graded' }))).toEqual([1])
    expect(ids(filterDocuments(docs, { ...all, grade: 'open' }))).toEqual([2])
  })
})
