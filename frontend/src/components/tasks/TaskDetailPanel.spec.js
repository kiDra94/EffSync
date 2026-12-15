import { mount, flushPromises, enableAutoUnmount } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import TaskDetailPanel from './TaskDetailPanel.vue'
import { useTaskStore } from '@/stores/entities/taskStore'
import { useTemplateStore } from '@/stores/entities/templateStore'

vi.mock('./TaskMembersList.vue', () => ({ default: { name: 'TaskMembersList', props: ['taskId'], template: '<div class="members-stub" />' } }))
const mounts = vi.hoisted(() => ({ comments: [] }))
vi.mock('./TaskComments.vue', () => ({ default: { name: 'TaskComments', props: ['taskId'], mounted() { mounts.comments.push(this.taskId) }, template: '<div class="comments-stub" />' } }))
vi.mock('./TaskGradeRemarks.vue', () => ({ default: { name: 'TaskGradeRemarks', props: ['taskId', 'canWrite'], template: '<div />' } }))
vi.mock('./TaskSubmissions.vue', () => ({ default: { name: 'TaskSubmissions', props: ['taskId', 'role'], template: '<div class="submissions-stub" />' } }))

enableAutoUnmount(afterEach)

// #147 FE9 (frames 6-2, 7-2; decisions Q10, Q11): the task detail panel
describe('TaskDetailPanel', () => {
  const task = {
    task_id: 1, title: 'Projekt Wetterstation', status: 'IN_PROGRESS', priority_id: 4, progress: 60,
    deadline: new Date(2026, 10, 18, 23, 59).toISOString(), description: 'Baut eine Wetterstation.',
    created_by: 2, assigned_to: 4, users_tasks_created_byTousers: { firstname: 'Anna', lastname: 'Lehrerin' },
    task_tags: [{ tags: { name: 'NVS' } }], _count: { comments: 7, task_documents: 0 },
  }
  let router, store
  const mountAt = async (id, { role = 'teacher', userId = 2, tasks = [task] } = {}) => {
    store = useTaskStore()
    store.tasks = tasks.map((t) => ({ ...t }))
    router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/tasks', name: 'TaskList', component: { template: '<router-view />' }, children: [{ path: ':id', name: 'TaskDetail', component: TaskDetailPanel }] }],
    })
    router.push(`/tasks/${id}?ansicht=liste`)
    await router.isReady()
    const wrapper = mount(TaskDetailPanel, { props: { role, userId, people: {}, now: new Date(2026, 10, 17, 14, 59) }, global: { plugins: [router] }, attachTo: document.body })
    await flushPromises()
    return wrapper
  }
  afterEach(() => { document.body.innerHTML = '' })

  it('loads the task by its id and shows title, deadline box and meta list', async () => {
    const wrapper = await mountAt(1)
    expect(wrapper.find('h2').text()).toBe('Projekt Wetterstation')
    expect(wrapper.find('.deadline__left').text()).toBe('Noch 1 Tag, 9 Std.')
    const meta = wrapper.findAll('.meta dt').map((d) => d.text())
    expect(meta).toEqual(['Status', 'Priorität', 'Fortschritt', 'Erstellt von', 'Zugewiesen an', 'Tags'])
    expect(wrapper.find('.meta').text()).toContain('Anna Lehrerin')
    expect(wrapper.find('.detail__description').text()).toBe('Baut eine Wetterstation.')
  })

  // #179 (finding 7): the assignee in the meta list
  it('names the assignee, and a dash without one', async () => {
    const assignee = (wrapper) => wrapper.find('[data-test="assignee"]').text()
    expect(assignee(await mountAt(1, { tasks: [{ ...task, users_tasks_assigned_toTousers: { firstname: 'Felix', lastname: 'Fuchs' } }] }))).toContain('Felix Fuchs')
    document.body.innerHTML = ''
    expect(assignee(await mountAt(1, { tasks: [{ ...task, assigned_to: null }] }))).toBe('–')
  })

  it('loads a task that is not in the list from the server', async () => {
    const getTaskById = vi.fn().mockResolvedValue({ ...task, task_id: 9, title: 'Nachgeladen' })
    store = useTaskStore()
    vi.spyOn(store, 'getTaskById').mockImplementation(getTaskById)
    const wrapper = await mountAt(9, { tasks: [] })
    expect(wrapper.find('h2').text()).toBe('Nachgeladen')
  })

  it('says when there is no such task', async () => {
    store = useTaskStore()
    vi.spyOn(store, 'getTaskById').mockRejectedValue({ response: { status: 404 } })
    const wrapper = await mountAt(99, { tasks: [] })
    expect(wrapper.text()).toContain('Aufgabe nicht gefunden')
  })

  it('closes with Escape back to the board and gives the focus back to the card', async () => {
    const getTaskById = vi.spyOn(useTaskStore(), 'getTaskById')
    const card = document.createElement('button')
    document.body.appendChild(card)
    card.focus()
    const wrapper = await mountAt(1)
    await wrapper.find('[role="dialog"]').trigger('keydown', { key: 'Escape' })
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('TaskList')
    expect(router.currentRoute.value.query).toEqual({ ansicht: 'liste' })
    // leaving the task's address loads nothing (no task "NaN")
    expect(getTaskById).not.toHaveBeenCalled()
    wrapper.unmount()
    expect(document.activeElement).toBe(card)
  })

  it('jumps to a section from its tab', async () => {
    const wrapper = await mountAt(1)
    const scroll = vi.fn()
    wrapper.find('#detail-comments').element.scrollIntoView = scroll
    const tabs = wrapper.findAll('.detail__tabs button')
    expect(tabs.map((t) => t.text().replace(/\s+/g, ' '))).toEqual(['Übersicht', 'Teilaufgaben 0', 'Abgaben 0', 'Kommentare 7'])
    // follow-up review: the count sits apart, so a narrow tab cuts the name, never the count
    expect(tabs[3].find('.detail__tab-count').text()).toBe('7')
    expect(tabs[3].attributes('title')).toBe('Kommentare 7')
    await tabs[3].trigger('click')
    expect(scroll).toHaveBeenCalled()
  })

  it("offers edit, template and delete to the creator, and nothing a student mustn't do", async () => {
    const items = async (options) => {
      document.body.innerHTML = ''
      const wrapper = await mountAt(1, options)
      const button = wrapper.find('.detail__head .ui-menu__button')
      if (!button.exists()) return []
      await button.trigger('click')
      return [...document.querySelectorAll('[role="menuitem"]')].map((i) => i.textContent.trim())
    }
    expect(await items({ role: 'teacher', userId: 2 })).toEqual(['Bearbeiten', 'Als Vorlage speichern', 'Löschen'])
    // #174 SR5: the assignee doesn't edit the task, a member with W does
    expect(await items({ role: 'student', userId: 4 })).toEqual([])
    const withWriter = [{ ...task, task_members: [{ user_id: 6, flags: 6 }] }]
    expect(await items({ role: 'student', userId: 6, tasks: withWriter })).toEqual(['Bearbeiten'])
    expect(await items({ role: 'student', userId: 8 })).toEqual([])
  })

  // #174 SR5 (decision S1): the status is everybody's on the task, the rest isn't
  it('lets the assignee change the status but not the priority', async () => {
    const assignee = await mountAt(1, { role: 'student', userId: 4 })
    expect(assignee.find('[data-test="status"] .ui-menu__button').exists()).toBe(true)
    expect(assignee.find('[data-test="priority"] .ui-menu__button').exists()).toBe(false)
    document.body.innerHTML = ''
    const outsider = await mountAt(1, { role: 'teacher', userId: 3 })
    expect(outsider.find('[data-test="status"] .ui-menu__button').exists()).toBe(false)
  })

  it('saves a template from the task', async () => {
    const wrapper = await mountAt(1)
    const add = vi.spyOn(useTemplateStore(), 'addTemplate').mockResolvedValue()
    await wrapper.find('.detail__head .ui-menu__button').trigger('click')
    ;[...document.querySelectorAll('[role="menuitem"]')].find((i) => i.textContent.includes('Vorlage')).click()
    await flushPromises()
    expect(add).toHaveBeenCalledWith({ name: 'Projekt Wetterstation', description: 'Baut eine Wetterstation.' })
    expect(wrapper.find('[role="status"]').text()).toBe('Als Vorlage gespeichert.')
  })

  it('changes status and priority in place through the store', async () => {
    const wrapper = await mountAt(1)
    const change = vi.spyOn(store, 'changeStatus').mockResolvedValue()
    const edit = vi.spyOn(store, 'editTask').mockResolvedValue()
    await wrapper.find('[data-test="status"] .ui-menu__button').trigger('click')
    ;[...document.querySelectorAll('[role="menuitemradio"]')].find((i) => i.textContent.includes('In Prüfung')).click()
    await flushPromises()
    expect(change).toHaveBeenCalledWith(1, 'IN_REVIEW')
    await wrapper.find('[data-test="priority"] .ui-menu__button').trigger('click')
    ;[...document.querySelectorAll('[role="menuitemradio"]')].find((i) => i.textContent.includes('Niedrig')).click()
    await flushPromises()
    expect(edit).toHaveBeenCalledWith(1, { priority_id: 1 })
  })

  // T29 (M21): the task's chat from the panel's header
  it('opens the task chat from its header', async () => {
    const { useChatStore } = await import('@/stores/entities/chatStore')
    const wrapper = await mountAt(1)
    const open = vi.spyOn(useChatStore(), 'openTaskChat').mockResolvedValue({ room_id: 12 })
    router.addRoute({ path: '/chat', name: 'Chat', component: { template: '<div />' } })
    await wrapper.find('.detail__chat').trigger('click')
    await flushPromises()
    expect(open).toHaveBeenCalledWith(1)
    expect(router.currentRoute.value.fullPath).toBe('/chat?room=12')
  })

  // FE9 review: another task in the same panel loads its own comments and submissions
  it('loads the sections anew for another task in the same panel', async () => {
    mounts.comments.length = 0
    const wrapper = await mountAt(1, { tasks: [task, { ...task, task_id: 2, title: 'Zweite' }] })
    await router.push('/tasks/2')
    await flushPromises()
    expect(wrapper.find('h2').text()).toBe('Zweite')
    expect(mounts.comments).toEqual([1, 2])
  })

  it("never shows an earlier task under a later task's address", async () => {
    store = useTaskStore()
    let answerFirst
    vi.spyOn(store, 'getTaskById')
      .mockImplementationOnce(() => new Promise((resolve) => { answerFirst = resolve }))
      .mockResolvedValueOnce({ ...task, task_id: 6, title: 'Sechs' })
    const wrapper = await mountAt(5, { tasks: [] })
    await router.push('/tasks/6')
    await flushPromises()
    answerFirst({ ...task, task_id: 5, title: 'Fünf' })
    await flushPromises()
    expect(wrapper.find('h2').text()).toBe('Sechs')
  })

  it('says "not found" for an address that is no task id', async () => {
    const wrapper = await mountAt('abc', { tasks: [] })
    expect(wrapper.text()).toContain('Aufgabe nicht gefunden')
  })

  // FE9 review: Escape in a field or an inner dialog closes that, not the panel
  it('stays open on Escape in a text field or an inner dialog', async () => {
    const wrapper = await mountAt(1)
    const body = wrapper.find('.detail__body').element
    const field = document.createElement('textarea')
    body.append(field)
    // FE10: inner dialogs (grading, removing a member) are teleported UiDialogs
    const inner = document.createElement('div')
    inner.setAttribute('role', 'dialog')
    document.body.append(inner)
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    inner.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('TaskDetail')
  })
})
