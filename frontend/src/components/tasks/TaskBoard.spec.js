import { mount, flushPromises } from '@vue/test-utils'
import TaskBoard from './TaskBoard.vue'
import { useTaskStore } from '@/stores/entities/taskStore'

vi.mock('vue-router', () => ({ useRouter: () => ({ push: vi.fn() }) }))

// #147 FE8 (frames 3-2, 22-2; decisions Q7, Q8, R1): the board
describe('TaskBoard', () => {
  // the student (user 4) created them (#174 SR5: who may move them)
  const tasks = [
    { task_id: 1, title: 'Projekt', status: 'TODO', progress: 0, parent_task_id: null, created_by: 4 },
    { task_id: 2, title: 'Teil', status: 'TODO', progress: 0, parent_task_id: 1, created_by: 4 },
    { task_id: 3, title: 'Referat', status: 'IN_PROGRESS', progress: 60, parent_task_id: null, created_by: 4 },
    { task_id: 4, title: 'Fertig', status: 'COMPLETED', progress: 100, parent_task_id: null, created_by: 4 },
    { task_id: 5, title: 'Gesperrt', status: 'IN_REVIEW', progress: 10, parent_task_id: null, is_locked: true, created_by: 4 },
  ]
  let store
  const mountBoard = (list = tasks) => {
    store = useTaskStore()
    store.tasks = list.map((t) => ({ ...t }))
    return mount(TaskBoard, { props: { tasks: store.tasks, userId: 4, role: 'student' }, attachTo: document.body })
  }
  afterEach(() => { document.body.innerHTML = '' })
  const card = (wrapper, id) => wrapper.findAllComponents({ name: 'TaskCard' }).find((c) => c.props('task').task_id === id)

  it('shows the five columns in board order with their counts', () => {
    const wrapper = mountBoard()
    const heads = wrapper.findAll('.column__head').map((h) => [h.find('.ui-tone-chip').text(), h.find('.column__count').text()])
    expect(heads).toEqual([['Offen', '1'], ['In Arbeit', '1'], ['In Prüfung', '1'], ['Pausiert', '0'], ['Erledigt', '1']])
    expect(wrapper.findAll('[data-status]').map((c) => c.attributes('data-status'))).toEqual(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'ON_HOLD', 'COMPLETED'])
  })

  it('shows projects as cards, their subtasks inside them, not as cards (Q8)', () => {
    const titles = mountBoard().findAllComponents({ name: 'TaskCard' }).map((c) => c.props('task').title)
    expect(titles).not.toContain('Teil')
    expect(titles).toContain('Projekt')
  })

  // T100 (M16): a drop into Erledigt below 100 % is refused before the store
  it('refuses Erledigt below 100 % with a message and leaves the store alone', async () => {
    const wrapper = mountBoard()
    const change = vi.spyOn(store, 'changeStatus')
    card(wrapper, 3).vm.$emit('move', store.tasks[2], 'COMPLETED')
    await flushPromises()
    expect(change).not.toHaveBeenCalled()
    expect(wrapper.find('[role="alert"]').text()).toBe('Erst bei 100 % Fortschritt erledigt')
  })

  it('moves a card with the status menu (the keyboard path)', async () => {
    const wrapper = mountBoard()
    const change = vi.spyOn(store, 'changeStatus').mockResolvedValue()
    card(wrapper, 1).vm.$emit('move', store.tasks[0], 'IN_PROGRESS')
    await flushPromises()
    expect(change).toHaveBeenCalledWith(1, 'IN_PROGRESS')
    expect(wrapper.find('[role="status"]').text()).toBe('„Projekt“ ist jetzt in „In Arbeit“.')
  })

  // the store puts the card back; the board says why
  it("shows the server's message when a move is refused (403)", async () => {
    const wrapper = mountBoard()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(store, 'changeStatus').mockRejectedValue({ response: { status: 403, data: { message: 'Keine Berechtigung für diese Aufgabe.' } } })
    card(wrapper, 1).vm.$emit('move', store.tasks[0], 'IN_REVIEW')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').text()).toBe('Keine Berechtigung für diese Aufgabe.')
  })

  it("doesn't let a locked card be dragged", () => {
    const wrapper = mountBoard()
    expect(card(wrapper, 5).attributes('data-draggable')).toBe('false')
    expect(card(wrapper, 1).attributes('data-draggable')).toBe('true')
  })

  // #174 SR5: a card moves only for who may change its status
  it("doesn't let a card be dragged by someone who may not move it", () => {
    const other = { task_id: 6, title: 'Fremd', status: 'TODO', progress: 0, parent_task_id: null, created_by: 2, task_members: [{ user_id: 9, flags: 4 }] }
    const wrapper = mountBoard([...tasks, other])
    expect(card(wrapper, 6).attributes('data-draggable')).toBe('false')
    expect(card(wrapper, 1).attributes('data-draggable')).toBe('true')
  })

  it('asks for a new task in a column with "+" and under Offen', async () => {
    const wrapper = mountBoard()
    await wrapper.findAll('.column__add')[1].trigger('click')
    await wrapper.find('.column__new').trigger('click')
    expect(wrapper.emitted('add')).toEqual([['IN_PROGRESS'], ['TODO']])
    expect(wrapper.findAll('.column__new')).toHaveLength(1)
  })

  // R1, R2: on phones the columns stack; the chips jump to them
  it('jumps to a column from its status chip', async () => {
    const wrapper = mountBoard()
    const scroll = vi.fn()
    wrapper.find('[data-status="IN_REVIEW"]').element.scrollIntoView = scroll
    const chips = wrapper.findAll('.board__jump button')
    expect(chips.map((c) => c.text())).toEqual(['Offen 1', 'In Arbeit 1', 'In Prüfung 1', 'Pausiert 0', 'Erledigt 1'])
    await chips[2].trigger('click')
    expect(scroll).toHaveBeenCalled()
  })

  // FE8 review: a subtask that matches while its project doesn't stays visible
  it('shows a matching subtask as its own card when its project is filtered out', () => {
    store = useTaskStore()
    store.tasks = tasks.map((t) => ({ ...t }))
    const wrapper = mount(TaskBoard, { props: { tasks: [store.tasks[1]], userId: 4, role: 'student' }, attachTo: document.body })
    expect(wrapper.findAllComponents({ name: 'TaskCard' }).map((c) => c.props('task').title)).toEqual(['Teil'])
    expect(wrapper.find('[data-status="TODO"] .column__count').text()).toBe('1')
  })
})
