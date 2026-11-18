import { describe, it, expect, vi, beforeEach } from 'vitest'
import { shallowMount, flushPromises } from '@vue/test-utils'
import { reactive, nextTick } from 'vue'

const route = reactive({ query: {} })
const router = { push: vi.fn(), replace: vi.fn() }
vi.mock('vue-router', () => ({ useRoute: () => route, useRouter: () => router }))
const taskStore = reactive({
  tasks: [],
  getTasks: vi.fn(),
})
vi.mock('@/stores/entities/taskStore', () => ({ useTaskStore: () => taskStore }))

import TaskView from './TaskView.vue'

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

  it('opens the task named in the address', async () => {
    route.query = { task: '2' }
    const wrapper = shallowMount(TaskView)
    await flushPromises()

    expect(formTask(wrapper).exists()).toBe(true)
    expect(formTask(wrapper).props('task')).toMatchObject({ task_id: 2 })
  })

  it('opens the next one when the search picks another task here', async () => {
    const wrapper = shallowMount(TaskView)
    await flushPromises()
    expect(formTask(wrapper).exists()).toBe(false)

    route.query = { task: '1' }
    await nextTick()

    expect(formTask(wrapper).props('task')).toMatchObject({ task_id: 1 })
  })

  // #147 FE5: "Neue Aufgabe" in the shell opens the empty form, /tasks?new=1
  it('opens the empty form for a new task and takes "new" out of the address', async () => {
    route.query = { new: '1', status: 'TODO' }
    const wrapper = shallowMount(TaskView)
    await flushPromises()

    expect(formTask(wrapper).exists()).toBe(true)
    expect(formTask(wrapper).props('task')).toBeNull()
    expect(router.replace).toHaveBeenCalledWith({ query: { status: 'TODO' } })
  })

  it('opens the empty form without waiting for the task list (FE5 review)', async () => {
    taskStore.getTasks.mockReturnValueOnce(new Promise(() => {}))
    route.query = { new: '1' }
    const wrapper = shallowMount(TaskView)
    await nextTick()

    expect(formTask(wrapper).exists()).toBe(true)
  })

  it('opens the empty form also when the list is already open', async () => {
    const wrapper = shallowMount(TaskView)
    await flushPromises()

    route.query = { new: '1' }
    await nextTick()

    expect(formTask(wrapper).props('task')).toBeNull()
  })

  // #147 FE7 review: the dashboard's "Überfällig" opens /tasks?due=overdue
  it('takes the due filter from the address', async () => {
    route.query = { due: 'overdue' }
    const wrapper = shallowMount(TaskView)
    await flushPromises()
    expect(wrapper.findComponent({ name: 'TaskToolbar' }).props('filters').due).toBe('overdue')
  })

  // #147 FE8 (decision Q7): board or list, kept in the address
  it('shows the board by default and the list with ?ansicht=liste', async () => {
    const board = shallowMount(TaskView)
    await flushPromises()
    expect(board.find('h1').text()).toBe('Aufgaben')
    expect(board.findComponent({ name: 'TaskBoard' }).exists()).toBe(true)
    expect(board.findComponent({ name: 'TaskList' }).exists()).toBe(false)

    route.query = { ansicht: 'liste' }
    const list = shallowMount(TaskView)
    await flushPromises()
    expect(list.findComponent({ name: 'TaskList' }).exists()).toBe(true)
    expect(list.findComponent({ name: 'TaskBoard' }).exists()).toBe(false)
  })

  it('switches the view through the address', async () => {
    route.query = { status: 'TODO' }
    const wrapper = shallowMount(TaskView)
    await flushPromises()
    wrapper.findComponent({ name: 'UiSegmented' }).vm.$emit('update:modelValue', 'list')
    expect(router.replace).toHaveBeenCalledWith({ query: { status: 'TODO', ansicht: 'liste' } })
  })

  it('opens the form from the board and a new task in a column', async () => {
    const wrapper = shallowMount(TaskView)
    await flushPromises()
    const board = wrapper.findComponent({ name: 'TaskBoard' })
    board.vm.$emit('open', taskStore.tasks[0])
    await nextTick()
    expect(formTask(wrapper).props('task')).toMatchObject({ task_id: 1 })

    board.vm.$emit('add', 'IN_REVIEW')
    await nextTick()
    expect(formTask(wrapper).props('task')).toEqual({ status: 'IN_REVIEW' })
  })

  it('hands the menu actions to their dialogs', async () => {
    const wrapper = shallowMount(TaskView)
    await flushPromises()
    wrapper.findComponent({ name: 'TaskBoard' }).vm.$emit('action', 'delete', taskStore.tasks[0])
    await nextTick()
    expect(wrapper.findComponent({ name: 'TaskDeleteDialog' }).props('task')).toMatchObject({ task_id: 1 })
  })
})
