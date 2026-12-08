import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { shallowMount, flushPromises } from '@vue/test-utils'
import { reactive, nextTick } from 'vue'

const route = reactive({ query: {} })
const router = { push: vi.fn(), replace: vi.fn() }
vi.mock('vue-router', () => ({ useRoute: () => route, useRouter: () => router }))
const taskStore = reactive({
  tasks: [],
  getTasks: vi.fn(),
  addTask: vi.fn(),
  editTask: vi.fn(),
  removeTask: vi.fn(),
  changeStatus: vi.fn(),
  saveCompletionRule: vi.fn(),
  createTaskWithSubtasks: vi.fn(),
})
vi.mock('@/stores/entities/taskStore', () => ({ useTaskStore: () => taskStore }))

import TaskView from './TaskView.vue'

// vue-router is mocked: the detail panel's router-view is a stub
const mountView = () => shallowMount(TaskView, { global: { stubs: { RouterView: true } } })

// M26 (T42): a search result opens its project or task: /tasks?task=<id>
describe('TaskView opened from the search', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    route.query = {}
    taskStore.tasks = [
      { task_id: 1, title: 'Mathe Projekt', parent_task_id: null },
      { task_id: 2, title: 'Mathe Kapitel 1', parent_task_id: 1 },
    ]
  })

  const formTask = (wrapper) => wrapper.findComponent({ name: 'TaskForm' })

  // #147 FE9: the old address of a task leads to its detail panel
  it('opens the task named in the address in its detail panel', async () => {
    route.query = { task: '2', ansicht: 'liste' }
    mountView()
    await flushPromises()

    expect(router.replace).toHaveBeenCalledWith({ name: 'TaskDetail', params: { id: 2 }, query: { ansicht: 'liste' } })
  })

  it('redirects the old address without waiting for the task list (FE9 review)', async () => {
    taskStore.getTasks.mockReturnValueOnce(new Promise(() => {}))
    route.query = { task: '2' }
    mountView()
    await nextTick()
    expect(router.replace).toHaveBeenCalledWith({ name: 'TaskDetail', params: { id: 2 }, query: {} })
  })

  it('opens the next one when the search picks another task here', async () => {
    mountView()
    await flushPromises()
    expect(router.replace).not.toHaveBeenCalled()

    route.query = { task: '1' }
    await nextTick()

    expect(router.replace).toHaveBeenCalledWith({ name: 'TaskDetail', params: { id: 1 }, query: {} })
  })

  // #147 FE5: "Neue Aufgabe" in the shell opens the empty form, /tasks?new=1
  it('opens the empty form for a new task and takes "new" out of the address', async () => {
    route.query = { new: '1', status: 'TODO' }
    const wrapper = mountView()
    await flushPromises()

    expect(formTask(wrapper).exists()).toBe(true)
    expect(formTask(wrapper).props('task')).toBeNull()
    expect(router.replace).toHaveBeenCalledWith({ query: { status: 'TODO' } })
  })

  it('opens the empty form without waiting for the task list (FE5 review)', async () => {
    taskStore.getTasks.mockReturnValueOnce(new Promise(() => {}))
    route.query = { new: '1' }
    const wrapper = mountView()
    await nextTick()

    expect(formTask(wrapper).exists()).toBe(true)
  })

  it('opens the empty form also when the list is already open', async () => {
    const wrapper = mountView()
    await flushPromises()

    route.query = { new: '1' }
    await nextTick()

    expect(formTask(wrapper).props('task')).toBeNull()
  })

  // #147 FE7 review: the dashboard's "Überfällig" opens /tasks?due=overdue
  it('takes the due filter from the address', async () => {
    route.query = { due: 'overdue' }
    const wrapper = mountView()
    await flushPromises()
    expect(wrapper.findComponent({ name: 'TaskToolbar' }).props('filters').due).toBe('overdue')
  })

  // #147 FE8 (decision Q7): board or list, kept in the address
  it('shows the board by default and the list with ?ansicht=liste', async () => {
    const board = mountView()
    await flushPromises()
    expect(board.find('h1').text()).toBe('Aufgaben')
    expect(board.findComponent({ name: 'TaskBoard' }).exists()).toBe(true)
    expect(board.findComponent({ name: 'TaskList' }).exists()).toBe(false)

    route.query = { ansicht: 'liste' }
    const list = mountView()
    await flushPromises()
    expect(list.findComponent({ name: 'TaskList' }).exists()).toBe(true)
    expect(list.findComponent({ name: 'TaskBoard' }).exists()).toBe(false)
  })

  it('switches the view through the address', async () => {
    route.query = { status: 'TODO' }
    const wrapper = mountView()
    await flushPromises()
    wrapper.findComponent({ name: 'UiSegmented' }).vm.$emit('update:modelValue', 'list')
    expect(router.replace).toHaveBeenCalledWith({ query: { status: 'TODO', ansicht: 'liste' } })
  })

  it('opens a card in the detail panel and a new task in a column', async () => {
    route.query = { ansicht: 'liste' }
    const wrapper = mountView()
    await flushPromises()
    wrapper.findComponent({ name: 'TaskList' }).vm.$emit('open', taskStore.tasks[0])
    expect(router.push).toHaveBeenCalledWith({ name: 'TaskDetail', params: { id: 1 }, query: { ansicht: 'liste' } })
    route.query = {}
    await nextTick()
    const board = wrapper.findComponent({ name: 'TaskBoard' })

    board.vm.$emit('add', 'IN_REVIEW')
    await nextTick()
    expect(formTask(wrapper).props('task')).toEqual({ status: 'IN_REVIEW' })
  })

  it('hands the menu actions to their dialogs', async () => {
    const wrapper = mountView()
    await flushPromises()
    wrapper.findComponent({ name: 'TaskBoard' }).vm.$emit('action', 'delete', taskStore.tasks[0])
    await nextTick()
    expect(wrapper.findComponent({ name: 'TaskDeleteDialog' }).props('task')).toMatchObject({ task_id: 1 })
  })
})

// #147 FE17: errors show in the open dialog or above the list, not in alert()
describe('TaskView errors', () => {
  const failure = { response: { data: { message: 'Keine Berechtigung' } } }

  beforeEach(() => {
    vi.clearAllMocks()
    route.query = {}
    taskStore.tasks = [{ task_id: 1, title: 'Mathe Projekt', parent_task_id: null, status: 'TODO' }]
    vi.spyOn(window, 'alert').mockImplementation(() => {})
  })

  afterEach(() => vi.restoreAllMocks())

  it('keeps the form open with the reason when saving fails', async () => {
    taskStore.addTask.mockRejectedValue(failure)
    const wrapper = mountView()
    await flushPromises()
    wrapper.findComponent({ name: 'TaskBoard' }).vm.$emit('add', 'TODO')
    await nextTick()
    wrapper.findComponent({ name: 'TaskForm' }).vm.$emit('save', { title: 'Neu' })
    await flushPromises()

    expect(wrapper.findComponent({ name: 'TaskForm' }).props('serverError')).toContain('Keine Berechtigung')
    expect(window.alert).not.toHaveBeenCalled()
  })

  it('keeps the delete question open with the reason when deleting fails', async () => {
    taskStore.removeTask.mockRejectedValue(failure)
    const wrapper = mountView()
    await flushPromises()
    wrapper.findComponent({ name: 'TaskBoard' }).vm.$emit('action', 'delete', taskStore.tasks[0])
    await nextTick()
    wrapper.findComponent({ name: 'TaskDeleteDialog' }).vm.$emit('delete')
    await flushPromises()

    expect(wrapper.findComponent({ name: 'TaskDeleteDialog' }).props('error')).toContain('Keine Berechtigung')
    expect(window.alert).not.toHaveBeenCalled()
  })

  it('says above the list when a move fails', async () => {
    route.query = { ansicht: 'liste' }
    taskStore.changeStatus.mockRejectedValue(failure)
    const wrapper = mountView()
    await flushPromises()
    wrapper.findComponent({ name: 'TaskList' }).vm.$emit('move', taskStore.tasks[0], 'DONE')
    await flushPromises()

    expect(wrapper.find('.tasks__error[role="alert"]').text()).toContain('Keine Berechtigung')
    expect(window.alert).not.toHaveBeenCalled()
  })

  // FE17 review: a request that fails after its dialog closed reports above
  // the list, never inside another dialog
  it('reports a save that fails after the form closed above the list', async () => {
    let reject
    taskStore.addTask.mockReturnValue(new Promise((_, r) => { reject = r }))
    const wrapper = mountView()
    await flushPromises()
    wrapper.findComponent({ name: 'TaskBoard' }).vm.$emit('add', 'TODO')
    await nextTick()
    wrapper.findComponent({ name: 'TaskForm' }).vm.$emit('save', { title: 'Neu' })
    wrapper.findComponent({ name: 'TaskForm' }).vm.$emit('close')
    await nextTick()
    wrapper.findComponent({ name: 'TaskBoard' }).vm.$emit('action', 'delete', taskStore.tasks[0])
    await nextTick()
    reject(failure)
    await flushPromises()

    expect(wrapper.findComponent({ name: 'TaskDeleteDialog' }).props('error')).toBe('')
    expect(wrapper.find('.tasks__error[role="alert"]').text()).toContain('Keine Berechtigung')
  })

  it('closes the form when the project was created but a subtask failed', async () => {
    taskStore.createTaskWithSubtasks.mockRejectedValue(Object.assign(new Error('403'), { parentTask: { task_id: 9, title: 'Projekt' } }))
    const wrapper = mountView()
    await flushPromises()
    wrapper.findComponent({ name: 'TaskBoard' }).vm.$emit('add', 'TODO')
    await nextTick()
    wrapper.findComponent({ name: 'TaskForm' }).vm.$emit('save-with-subtasks', { taskData: { title: 'Projekt' }, subtasks: [{ title: 'A' }] })
    await flushPromises()

    expect(wrapper.findComponent({ name: 'TaskForm' }).exists()).toBe(false)
    expect(wrapper.find('.tasks__error[role="alert"]').text()).toContain('Projekt')
  })

  it('clears the list message when the view changes', async () => {
    route.query = { ansicht: 'liste' }
    taskStore.changeStatus.mockRejectedValue(failure)
    const wrapper = mountView()
    await flushPromises()
    wrapper.findComponent({ name: 'TaskList' }).vm.$emit('move', taskStore.tasks[0], 'DONE')
    await flushPromises()
    expect(wrapper.find('.tasks__error').exists()).toBe(true)

    route.query = {}
    await flushPromises()
    expect(wrapper.find('.tasks__error').exists()).toBe(false)
  })
})
