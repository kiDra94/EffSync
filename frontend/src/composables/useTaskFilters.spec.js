import { describe, it, expect, vi, afterEach } from 'vitest'
import { ref } from 'vue'
import { useTaskFilters } from './useTaskFilters'

// T57 (M18): filter by status, priority, due date and text
describe('useTaskFilters', () => {
  afterEach(() => vi.useRealTimers())

  const tasks = ref([
    { task_id: 1, title: 'Mathe Test', status: 'TODO', priority_id: 4, deadline: '2026-11-07T10:00:00Z' },
    { task_id: 2, title: 'Englisch', status: 'IN_PROGRESS', priority_id: 2, deadline: '2026-11-08T15:00:00Z' },
    { task_id: 3, title: 'Projekt', status: 'TODO', priority_id: 3, deadline: '2026-11-12T08:00:00Z' },
    { task_id: 4, title: 'Referat', status: 'COMPLETED', priority_id: 1, deadline: '2026-11-01T08:00:00Z' },
    { task_id: 5, title: 'Ohne Termin', status: 'TODO', priority_id: 2, deadline: null },
  ])

  const filter = (options) => {
    const state = {
      searchQuery: ref(''),
      filterStatus: ref('all'),
      sortBy: ref('date'),
      filterPriority: ref('all'),
      filterDue: ref('all'),
      ...options,
    }
    const { filteredAndSorted } = useTaskFilters(
      tasks, state.searchQuery, state.filterStatus, state.sortBy,
      { filterPriority: state.filterPriority, filterDue: state.filterDue },
    )
    return filteredAndSorted.value.map((t) => t.task_id).sort()
  }

  it('filters by priority', () => {
    expect(filter({ filterPriority: ref(2) })).toEqual([2, 5])
    expect(filter({ filterPriority: ref('4') })).toEqual([1])
  })

  it('filters by due date: overdue, today, next 7 days, none', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-08T09:00:00Z'))

    // overdue: past deadline and not completed
    expect(filter({ filterDue: ref('overdue') })).toEqual([1])
    expect(filter({ filterDue: ref('today') })).toEqual([2])
    expect(filter({ filterDue: ref('week') })).toEqual([2, 3])
    expect(filter({ filterDue: ref('none') })).toEqual([5])
  })

  it('combines text, status, priority and due date', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-08T09:00:00Z'))

    expect(
      filter({
        searchQuery: ref('pro'),
        filterStatus: ref('TODO'),
        filterPriority: ref(3),
        filterDue: ref('week'),
      }),
    ).toEqual([3])
  })

  it('keeps the old call without the new filters working', () => {
    const { filteredAndSorted } = useTaskFilters(tasks, ref(''), ref('all'), ref('date'))
    expect(filteredAndSorted.value).toHaveLength(5)
  })

  // review M18 (9): "Nächste 7 Tage" is today and the six days after it
  it('ends the 7-day window before the same weekday next week', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-08T09:00:00'))
    const week = ref([
      { task_id: 1, title: 'A', status: 'TODO', deadline: '2026-11-14T23:00:00' },
      { task_id: 2, title: 'B', status: 'TODO', deadline: '2026-11-15T08:00:00' },
    ])

    const { filteredAndSorted } = useTaskFilters(week, ref(''), ref('all'), ref('date'), {
      filterDue: ref('week'),
    })
    expect(filteredAndSorted.value.map((t) => t.task_id)).toEqual([1])
  })

  // #147 FE8: the toolbar's "Meine Aufgaben" and "Tags", and the sort order
  describe('board toolbar', () => {
    const board = ref([
      { task_id: 1, title: 'Mir zugewiesen', status: 'TODO', assigned_to: 4, created_by: 2, deadline: '2026-11-20T10:00:00Z', task_tags: [{ tags: { name: 'Mathe' } }] },
      { task_id: 2, title: 'Ich bin Mitglied', status: 'TODO', assigned_to: 9, created_by: 2, task_members: [{ user_id: 4 }], deadline: null, task_tags: [{ tags: { name: 'Deutsch' } }] },
      { task_id: 3, title: 'Selbst erstellt', status: 'TODO', assigned_to: null, created_by: 4, deadline: '2026-11-18T10:00:00Z' },
      { task_id: 4, title: 'Fremd', status: 'TODO', assigned_to: 7, created_by: 2, deadline: '2026-11-19T10:00:00Z', task_tags: [{ tags: { name: 'Mathe' } }] },
    ])
    const ids = (options, sortBy = 'date') => useTaskFilters(board, ref(''), ref('all'), ref(sortBy), options)
      .filteredAndSorted.value.map((t) => t.task_id)

    it('keeps my tasks: assigned to me, a member, or created by me', () => {
      expect(ids({ filterMine: ref(true), userId: ref(4) }).sort()).toEqual([1, 2, 3])
      expect(ids({ filterMine: ref(false), userId: ref(4) }).sort()).toEqual([1, 2, 3, 4])
      // FE8 review: without a known user nothing is mine (null isn't "null")
      expect(ids({ filterMine: ref(true), userId: ref(null) })).toEqual([])
    })

    it('filters by a tag name', () => {
      expect(ids({ filterTag: ref('Mathe') }).sort()).toEqual([1, 4])
      expect(ids({ filterTag: ref('all') })).toHaveLength(4)
    })

    it('sorts by deadline with the tasks without one last', () => {
      expect(ids({})).toEqual([3, 4, 1, 2])
    })

    it('lists the tag names of all tasks, sorted, once each', async () => {
      const { tagNames } = await import('./useTaskFilters')
      expect(tagNames(board.value)).toEqual(['Deutsch', 'Mathe'])
    })
  })
})
