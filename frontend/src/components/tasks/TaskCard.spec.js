import { mount, flushPromises } from '@vue/test-utils'
import TaskCard from './TaskCard.vue'

const { push, openTaskChat } = vi.hoisted(() => ({
  push: vi.fn(),
  openTaskChat: vi.fn().mockResolvedValue({ room_id: 12 }),
}))
vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }))
vi.mock('@/stores/entities/chatStore', () => ({ useChatStore: () => ({ openTaskChat }) }))

// #147 FE8 (frame 3-2, P2: 08_…:281, F9): the board's task card
describe('TaskCard', () => {
  const now = new Date(2026, 10, 17, 9, 0)
  const base = { task_id: 7, title: 'Referat', priority_id: 2, status: 'TODO', progress: 0, created_by: 2, assigned_to: 4 }
  const mountCard = (task = {}, props = {}) => mount(TaskCard, {
    props: { task: { ...base, ...task }, tasks: [], userId: 4, role: 'student', now, people: { 4: 'Felix Fuchs', 5: 'Laura Gruber' }, ...props },
    attachTo: document.body,
  })
  afterEach(() => { document.body.innerHTML = '' })
  const menuItems = async (wrapper) => {
    await wrapper.find('.tcard__menu button').trigger('click')
    return [...document.querySelectorAll('[role="menuitem"]')]
  }

  // P2: the deadline larger and in its own line, its urgency as a colored chip
  it.each([
    ['tomorrow', new Date(2026, 10, 18, 23, 59), 'Mi, 18.11., 23:59', 'morgen fällig', 'tone-overdue'],
    ['in 3 days', new Date(2026, 10, 20, 12, 0), 'Fr, 20.11., 12:00', 'in 3 Tagen', 'tone-soon'],
    ['overdue', new Date(2026, 10, 13, 12, 0), 'Fr, 13.11., 12:00', 'Überfällig seit 4 Tagen', 'tone-overdue'],
  ])('shows the due date and the chip for a deadline %s (P2)', (_, deadline, date, chip, tone) => {
    const wrapper = mountCard({ deadline: deadline.toISOString() })
    expect(wrapper.find('.tcard__due').text()).toBe(date)
    expect(wrapper.find('.tcard__due').classes()).toContain('tcard__due--strong')
    expect(wrapper.find('.ui-tone-chip').text()).toBe(chip)
    expect(wrapper.find('.ui-tone-chip').classes()).toContain(tone)
  })

  it('says "Kein Termin" and shows no chip without a deadline, and none when done', () => {
    const none = mountCard({ deadline: null })
    expect(none.find('.tcard__due').text()).toBe('Kein Termin')
    expect(none.find('.ui-tone-chip').exists()).toBe(false)
    const done = mountCard({ status: 'COMPLETED', progress: 100, deadline: new Date(2026, 10, 13).toISOString() })
    expect(done.find('.ui-tone-chip').exists()).toBe(false)
    expect(done.classes()).toContain('is-done')
  })

  it.each([[1, 'low', 'Niedrig'], [2, 'mid', 'Mittel'], [3, 'high', 'Hoch'], [4, 'urgent', 'Dringend']])(
    'flags priority %i with its own class', (priority, tone, label) => {
      const flag = mountCard({ priority_id: priority }).find('.ui-prio')
      expect(flag.classes()).toContain(`prio-${tone}`)
      expect(flag.text()).toBe(label)
    })

  it('shows the subtasks done, the tags, the counts (K3) and the members', () => {
    const wrapper = mountCard({
      progress: 60,
      task_tags: [{ tags: { name: 'NVS' } }, { tags: { name: 'Projekt' } }],
      _count: { comments: 7, task_documents: 3 },
      task_members: [{ user_id: 4 }, { user_id: 5 }],
    }, { tasks: [{ task_id: 8, parent_task_id: 7, status: 'COMPLETED' }, { task_id: 9, parent_task_id: 7, status: 'TODO' }] })
    expect(wrapper.find('.tcard__subtasks').text()).toContain('1/2 Teilaufgaben')
    expect(wrapper.find('.tcard__subtasks').text()).toContain('60 %')
    expect(wrapper.findAll('.tcard__tag').map((t) => t.text())).toEqual(['NVS', 'Projekt'])
    // the figure for the eye, the words for screen readers
    expect(wrapper.find('[data-test="comments"] [aria-hidden="true"]:last-child').text()).toBe('7')
    expect(wrapper.find('[data-test="comments"] .visually-hidden').text()).toBe('7 Kommentare')
    expect(wrapper.find('[data-test="files"] .visually-hidden').text()).toBe('3 Dateien')
    expect(wrapper.findAll('.tcard__people .ui-avatar').map((a) => a.attributes('title'))).toEqual(['Felix Fuchs', 'Laura Gruber'])
  })

  it('marks a private task with a lock (K4) and a locked one with its own', () => {
    expect(mountCard({ created_by: 4, assigned_to: null }).find('.tcard__private').text()).toBe('Privat')
    expect(mountCard().find('.tcard__private').exists()).toBe(false)
    expect(mountCard({ is_locked: true }).find('.tcard__locked').text()).toBe('Gesperrt')
  })

  it('shows no emoji', () => {
    const html = mountCard({ task_tags: [{ tags: { name: 'NVS' } }], deadline: now.toISOString() }).html()
    expect(html).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u)
  })

  it('opens the task from its title', async () => {
    const wrapper = mountCard()
    await wrapper.find('.tcard__open').trigger('click')
    expect(wrapper.emitted('open')).toEqual([[expect.objectContaining({ task_id: 7 })]])
  })

  // the keyboard path of drag and drop; T100 (M16): Erledigt only at 100 %
  it('moves through the status menu, and only to Erledigt at 100 %', async () => {
    const wrapper = mountCard({ progress: 40 })
    const items = await menuItems(wrapper)
    const done = items.find((i) => i.textContent.includes('Erledigt'))
    expect(done.getAttribute('aria-disabled')).toBe('true')
    expect(items.find((i) => i.textContent.includes('Offen')).getAttribute('aria-disabled')).toBe('true')
    items.find((i) => i.textContent.includes('In Arbeit')).click()
    await flushPromises()
    expect(wrapper.emitted('move')).toEqual([[expect.objectContaining({ task_id: 7 }), 'IN_PROGRESS']])
  })

  it('offers the actions of the role in the same menu', async () => {
    const student = (await menuItems(mountCard())).map((i) => i.textContent.trim())
    expect(student).toEqual(expect.arrayContaining(['Bearbeiten', 'Abgabe hochladen', 'Chat zur Aufgabe', 'Löschen']))
    expect(student).not.toContain('Bewerten')
    document.body.innerHTML = ''
    const teacher = (await menuItems(mountCard({}, { role: 'teacher' }))).map((i) => i.textContent.trim())
    expect(teacher).toContain('Bewerten')
    expect(teacher).not.toContain('Abgabe hochladen')
  })

  // GOALS.md M21 (T29): the task's chat opens from the card, with task_id set
  it('opens the task chat and shows it in the chat view', async () => {
    const items = await menuItems(mountCard())
    items.find((i) => i.textContent.includes('Chat zur Aufgabe')).click()
    await flushPromises()
    expect(openTaskChat).toHaveBeenCalledWith(7)
    expect(push).toHaveBeenCalledWith({ name: 'Chat', query: { room: '12' } })
  })

  it('hands the other actions to the board', async () => {
    const wrapper = mountCard()
    const items = await menuItems(wrapper)
    items.find((i) => i.textContent.includes('Löschen')).click()
    await flushPromises()
    expect(wrapper.emitted('action')).toEqual([['delete', expect.objectContaining({ task_id: 7 })]])
  })

  // Q8: the project's subtasks inside its card; T100 (M16): ticked only at 100 %
  describe('subtasks', () => {
    const tasks = [
      { task_id: 8, title: 'Schaltung', parent_task_id: 7, status: 'COMPLETED', progress: 100 },
      { task_id: 9, title: 'Messung', parent_task_id: 7, status: 'TODO', progress: 40 },
      { task_id: 10, title: 'Bericht', parent_task_id: 7, status: 'IN_PROGRESS', progress: 100 },
    ]
    const open = async (task = {}) => {
      const wrapper = mountCard({ progress: 33, ...task }, { tasks })
      const toggle = wrapper.find('.tcard__subtasks-toggle')
      expect(toggle.attributes('aria-expanded')).toBe('false')
      await toggle.trigger('click')
      expect(toggle.attributes('aria-expanded')).toBe('true')
      return wrapper
    }

    it('lists the subtasks with their ticks, a box only from 100 %', async () => {
      const wrapper = await open()
      const boxes = wrapper.findAll('.tcard__subtask input[type="checkbox"]')
      expect(wrapper.findAll('.tcard__subtask').map((s) => s.text())).toEqual(['Schaltung', 'Messung', 'Bericht'])
      expect(boxes.map((b) => b.element.checked)).toEqual([true, false, false])
      expect(boxes[1].attributes('disabled')).toBeDefined()
      expect(boxes[1].attributes('title')).toBe('Erst bei 100 % Fortschritt erledigt')
      await boxes[2].setValue(true)
      expect(wrapper.emitted('move')).toEqual([[expect.objectContaining({ task_id: 10 }), 'COMPLETED']])
      await boxes[0].setValue(false)
      expect(wrapper.emitted('move')[1]).toEqual([expect.objectContaining({ task_id: 8 }), 'TODO'])
    })

    it('shows the completion rule with them', async () => {
      const rule = { operator: 'AND', conditions: [{ taskId: 8 }, { taskId: 9 }] }
      const wrapper = await open({ completion_rule: rule })
      expect(wrapper.findComponent({ name: 'RuleVisualizer' }).props('rule')).toEqual(rule)
    })
  })

  // FE8 review: the box shows the data; a refused move leaves it as it was
  it('puts a subtask box back until the data changes', async () => {
    const tasks = [{ task_id: 10, title: 'Bericht', parent_task_id: 7, status: 'IN_PROGRESS', progress: 100 }]
    const wrapper = mountCard({ progress: 50 }, { tasks })
    await wrapper.find('.tcard__subtasks-toggle').trigger('click')
    const box = wrapper.find('.tcard__subtask input')
    await box.setValue(true)
    expect(wrapper.emitted('move')).toHaveLength(1)
    expect(box.element.checked).toBe(false)
  })

  // FE8 review: the structure only for those who may see it (as before FE8)
  it('shows the subtasks only to the teacher, the creator, the assignee or a member', () => {
    const tasks = [{ task_id: 10, title: 'Bericht', parent_task_id: 7, status: 'TODO' }]
    const other = mountCard({ created_by: 2, assigned_to: 9, task_members: [] }, { tasks })
    expect(other.find('.tcard__subtasks-toggle').exists()).toBe(false)
    expect(mountCard({}, { tasks }).find('.tcard__subtasks-toggle').exists()).toBe(true)
  })

  it('offers the upload only to students', async () => {
    const items = (await menuItems(mountCard({}, { role: null }))).map((i) => i.textContent.trim())
    expect(items).not.toContain('Abgabe hochladen')
  })
})
