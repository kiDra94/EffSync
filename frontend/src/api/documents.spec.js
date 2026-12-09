import { fetchDocuments } from './documents'
import { apiClient } from './httpClient'

vi.mock('./httpClient')

// #153 FG2 (G5, decision P2): the documents list, optionally one task's
describe('fetchDocuments', () => {
  beforeEach(() => {
    apiClient.get = vi.fn().mockResolvedValue({ data: [{ document_id: 3, name: 'abgabe.pdf' }] })
  })

  it('asks for all visible documents without a task', async () => {
    const docs = await fetchDocuments()
    expect(apiClient.get).toHaveBeenCalledWith('/documents', { params: undefined })
    expect(docs[0]).toMatchObject({ document_id: 3, name: 'abgabe.pdf' })
  })

  it("asks only for a task's documents with its id", async () => {
    await fetchDocuments({ taskId: 7 })
    expect(apiClient.get).toHaveBeenCalledWith('/documents', { params: { task_id: 7 } })
  })
})
