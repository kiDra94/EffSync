import { mount } from '@vue/test-utils'
import TaskToolbar from './TaskToolbar.vue'

// #147 FE8 (frame 3-2; T57): text, Meine Aufgaben, Priorität, Fälligkeit, Tags and sorting
describe('TaskToolbar', () => {
  const filters = { search: '', mine: false, priority: 'all', due: 'all', tag: 'all', sortBy: 'date', status: 'all' }
  const mountIt = (props = {}) => mount(TaskToolbar, {
    props: { filters: { ...filters }, tags: ['Deutsch', 'Mathe'], ...props },
    attachTo: document.body,
  })
  afterEach(() => { document.body.innerHTML = '' })
  const changed = (wrapper) => wrapper.emitted('update:filters').at(-1)[0]
  const choose = async (wrapper, menuLabel, itemText) => {
    await wrapper.find(`[aria-label^="${menuLabel}"]`).trigger('click')
    ;[...document.querySelectorAll('[role="menuitemradio"]')].find((i) => i.textContent.includes(itemText)).click()
  }

  it('filters by text', async () => {
    const wrapper = mountIt()
    const input = wrapper.find('input[type="search"]')
    expect(input.attributes('placeholder')).toBe('In Aufgaben filtern')
    await input.setValue('Mathe')
    expect(changed(wrapper)).toMatchObject({ search: 'Mathe' })
  })

  it('toggles "Meine Aufgaben"', async () => {
    const wrapper = mountIt()
    const mine = wrapper.find('[data-test="mine"]')
    expect(mine.attributes('aria-pressed')).toBe('false')
    await mine.trigger('click')
    expect(changed(wrapper)).toMatchObject({ mine: true })
  })

  it('picks a priority, a due date, a tag and the sort order from their menus', async () => {
    const wrapper = mountIt()
    await choose(wrapper, 'Priorität', 'Hoch')
    expect(changed(wrapper)).toMatchObject({ priority: 3 })
    await choose(wrapper, 'Fälligkeit', 'Überfällig')
    expect(changed(wrapper)).toMatchObject({ due: 'overdue' })
    await choose(wrapper, 'Tags', 'Mathe')
    expect(changed(wrapper)).toMatchObject({ tag: 'Mathe' })
    await choose(wrapper, 'Sortierung', 'Nach Priorität')
    expect(changed(wrapper)).toMatchObject({ sortBy: 'priority' })
  })

  it('names the chosen filter on its chip and marks it active', () => {
    const wrapper = mountIt({ filters: { ...filters, priority: 4 } })
    const chip = wrapper.find('[aria-label^="Priorität"]')
    expect(chip.text()).toContain('Dringend')
    expect(chip.classes()).toContain('is-on')
  })

  it('hides the tags without any and shows a status filter that came with the address', async () => {
    expect(mountIt({ tags: [] }).find('[aria-label^="Tags"]').exists()).toBe(false)
    // FE8 review: a tag filter whose tag is gone stays visible, so it can be cleared
    expect(mountIt({ tags: [], filters: { ...filters, tag: 'Mathe' } }).find('[aria-label^="Tags"]').text()).toContain('Mathe')
    const wrapper = mountIt({ filters: { ...filters, status: 'IN_REVIEW' } })
    const status = wrapper.find('[data-test="status-filter"]')
    expect(status.text()).toContain('In Prüfung')
    await status.trigger('click')
    expect(changed(wrapper)).toMatchObject({ status: 'all' })
  })
})
