import { mount as baseMount, flushPromises, RouterLinkStub } from '@vue/test-utils'
import QuickNote from './QuickNote.vue'
import { useNoteStore } from '@/stores/entities/noteStore'

const mount = (component) => baseMount(component, { global: { stubs: { RouterLink: RouterLinkStub } } })

// #147 FE7 (frame 1-2): a thought straight into the notes
describe('QuickNote', () => {
  afterEach(() => { useNoteStore().notes = [] })

  it('saves the text as a note and says so', async () => {
    const addNote = vi.spyOn(useNoteStore(), 'addNote').mockResolvedValue({})
    const wrapper = mount(QuickNote)
    await wrapper.find('input').setValue('  Mathe-Hausübung abgeben  ')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(addNote).toHaveBeenCalledWith({ title: 'Schnelle Notiz', description: 'Mathe-Hausübung abgeben' })
    expect(wrapper.find('input').element.value).toBe('')
    expect(wrapper.find('[role="status"]').text()).toBe('In den Notizen gespeichert.')
  })

  it('sends nothing without text and keeps the text when saving fails', async () => {
    const addNote = vi.spyOn(useNoteStore(), 'addNote').mockRejectedValue(new Error('offline'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const wrapper = mount(QuickNote)
    await wrapper.find('form').trigger('submit')
    expect(addNote).not.toHaveBeenCalled()
    await wrapper.find('input').setValue('Idee')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.find('input').element.value).toBe('Idee')
    expect(wrapper.find('[role="alert"]').text()).toBe('Die Notiz konnte nicht gespeichert werden.')
  })

  // the user's check (2026-12-15): the newest notes under the quick note
  it('lists the four newest notes, each opening on the notes page', async () => {
    useNoteStore().notes = [
      { note_id: 1, title: 'Alt', description: 'a', created_at: '2026-12-01T08:00:00Z' },
      { note_id: 2, title: 'Geändert', description: 'b', created_at: '2026-11-01T08:00:00Z', updated_at: '2026-12-14T08:00:00Z' },
      { note_id: 3, title: 'Neu', description: 'Referat gliedern', created_at: '2026-12-13T08:00:00Z' },
      { note_id: 4, title: '', description: 'ohne Titel', created_at: '2026-12-12T08:00:00Z' },
      { note_id: 5, title: 'Älteste', description: 'e', created_at: '2026-10-01T08:00:00Z' },
    ]
    const wrapper = mount(QuickNote)
    const items = wrapper.findAll('[data-test="recent-notes"] li')
    expect(items.map((item) => item.find('.recent__name').text())).toEqual(['Geändert', 'Neu', 'Schnelle Notiz', 'Alt'])
    expect(items[1].find('.recent__text').text()).toBe('Referat gliedern')
    expect(items[0].find('.recent__date').text()).toBe('14.12.2026')
    expect(items[1].findComponent(RouterLinkStub).props('to')).toEqual({ name: 'NoteLists', query: { note: 3 } })
    const all = wrapper.findAllComponents(RouterLinkStub).find((link) => link.text() === 'Alle Notizen')
    expect(all.props('to')).toEqual({ name: 'NoteLists' })
  })

  it('says so when there are no notes yet', () => {
    const wrapper = mount(QuickNote)
    expect(wrapper.find('[data-test="recent-notes"]').exists()).toBe(false)
    expect(wrapper.find('.panel-empty').text()).toBe('Noch keine Notizen. Was du oben einträgst, landet hier.')
  })

  it('leads from its heading to the notes page', () => {
    const heading = mount(QuickNote).find('h2 [data-test="quick-note-heading"]')
    expect(heading.text()).toBe('Schnelle Notiz')
    expect(heading.findComponent(RouterLinkStub).props('to')).toEqual({ name: 'NoteLists' })
  })
})
