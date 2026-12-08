import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const api = vi.hoisted(() => ({
  fetchMetrics: vi.fn(),
  fetchDocuments: vi.fn(),
  fetchMyGrades: vi.fn(),
  classes: vi.fn(),
  departments: vi.fn(),
}))
vi.mock('@/api/metrics', () => ({ fetchMetrics: api.fetchMetrics }))
vi.mock('@/api/documents', () => ({ fetchDocuments: api.fetchDocuments, fetchMyGrades: api.fetchMyGrades }))
vi.mock('@/api/schoolOrganization', () => ({
  classesApi: { list: api.classes },
  departmentsApi: { list: api.departments },
}))

import { useMetricsStore } from './metricsStore'

// FA-30 to FA-35 (M24), M25 step 1: the dashboard's data through a store;
// #147 FE7 (T83, decision K1): only what the tiles of each role need
describe('metricsStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    api.fetchMetrics.mockResolvedValue({ openTasks: 4, totalTasks: 9, completedTasks: 5 })
    api.fetchDocuments.mockResolvedValue([
      { added_by: 3 },
      { added_by: 7, permissions: { can_grade: true } },
      { added_by: 3 },
      { added_by: 8, permissions: { can_grade: true }, grade: '2' },
      { added_by: 9, permissions: { can_grade: true }, feedback: 'gut' },
    ])
    api.fetchMyGrades.mockResolvedValue([{ grade: '1' }, { grade: '3' }])
    api.classes.mockResolvedValue([{}])
    api.departments.mockResolvedValue([{}, {}])
  })

  it('reads one metric with its parameters', async () => {
    api.fetchMetrics.mockResolvedValue({ labels: [] })

    await expect(useMetricsStore().getMetric('trends', { period: 'week' })).resolves.toEqual({ labels: [] })
    expect(api.fetchMetrics).toHaveBeenCalledWith('trends', { period: 'week' })
  })

  // FE7 review: the strip and the status panel ask for task-progress at once
  it('shares one request between identical calls that overlap', async () => {
    let answer
    api.fetchMetrics.mockImplementationOnce(() => new Promise((resolve) => { answer = resolve }))
    const store = useMetricsStore()
    const first = store.getMetric('task-progress')
    const second = store.getMetric('task-progress')
    answer({ totalTasks: 1 })
    await expect(Promise.all([first, second])).resolves.toEqual([{ totalTasks: 1 }, { totalTasks: 1 }])
    expect(api.fetchMetrics).toHaveBeenCalledTimes(1)
    api.fetchMetrics.mockResolvedValueOnce({ totalTasks: 2 })
    await expect(store.getMetric('task-progress')).resolves.toEqual({ totalTasks: 2 })
  })

  it("counts a teacher's tiles: classes, own documents and submissions to grade", async () => {
    const counts = await useMetricsStore().loadDashboardCounts({ userId: 3, role: 'teacher' })

    // to grade: may grade it, no grade and no feedback yet (as on /documents)
    expect(counts).toEqual({ openTasks: 4, classes: 1, ownDocuments: 2, toGrade: 1 })
    expect(api.departments).not.toHaveBeenCalled()
    expect(api.fetchMyGrades).not.toHaveBeenCalled()
  })

  it("counts an admin's departments instead of the classes", async () => {
    const counts = await useMetricsStore().loadDashboardCounts({ userId: 3, role: 'admin' })

    expect(counts).toMatchObject({ departments: 2, ownDocuments: 2 })
    expect(api.classes).not.toHaveBeenCalled()
  })

  it("counts a student's grades and loads nothing they don't see (K1)", async () => {
    const counts = await useMetricsStore().loadDashboardCounts({ userId: 4, role: 'student' })

    expect(counts).toEqual({ openTasks: 4, grades: 2 })
    expect(api.fetchDocuments).not.toHaveBeenCalled()
    expect(api.classes).not.toHaveBeenCalled()
  })

  it('survives failed requests: 0, and no open-task count without the metric', async () => {
    api.fetchDocuments.mockRejectedValue(new Error('offline'))
    api.fetchMetrics.mockRejectedValue(new Error('offline'))

    const counts = await useMetricsStore().loadDashboardCounts({ userId: 3, role: 'teacher' })

    expect(counts).toEqual({ openTasks: null, classes: 1, ownDocuments: 0, toGrade: 0 })
  })
})
