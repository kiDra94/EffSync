import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises, config } from '@vue/test-utils'

vi.mock('@/stores/entities/noteStore', async () => {
  const { reactive } = await vi.importActual('vue')
  const store = reactive({ notes: [], getNotes: vi.fn(), addNote: vi.fn(), editNote: vi.fn(), removeNote: vi.fn() })
  return { useNoteStore: () => store }
})

const route = { query: {} }
vi.mock('vue-router', () => ({ useRoute: () => route }))

import NoteView from './NoteView.vue'
import { useNoteStore } from '@/stores/entities/noteStore'

config.global.stubs = { ...config.global.stubs, teleport: true }

// T111 (personal notes); #147 FE13: cards with the priority flag, search and
// filter, the form and the delete question as dialogs, an empty state
describe('NoteView', () => {
  const store = useNoteStore()
  const notes = [
    { note_id: 1, title: 'Referat gliedern', description: 'Einleitung, drei Punkte, Schluss', priority_id: 3, created_at: '2026-11-18T08:00:00Z' },
    { note_id: 2, title: 'Bücher zurückgeben', description: 'Bibliothek bis Freitag', priority_id: 1, created_at: '2026-11-17T08:00:00Z' },
  ]
  const mountIt = async (list = notes) => {
    store.notes = list.map((n) => ({ ...n }))
    store.getNotes.mockResolvedValue(undefined)
    const wrapper = mount(NoteView, { attachTo: document.body })
    await flushPromises()
    return wrapper
  }
  beforeEach(() => { vi.clearAllMocks(); route.query = {} })
  afterEach(() => { document.body.innerHTML = '' })

  it('says how to start without notes', async () => {
    const wrapper = await mountIt([])
    expect(wrapper.find('.ui-empty').text()).toContain('Noch keine Notizen.')
    expect(wrapper.find('.ui-empty').text()).toContain('Halte deinen ersten Gedanken fest.')
    await wrapper.find('.ui-empty button').trigger('click')
    expect(wrapper.find('[role="dialog"] h2').text()).toBe('Neue Notiz')
  })

  it('shows each note with its priority and filters by priority and text', async () => {
    const wrapper = await mountIt()
    expect(wrapper.findAll('.note-card h2').map((h) => h.text())).toEqual(['Referat gliedern', 'Bücher zurückgeben'])
    expect(wrapper.find('.note-card').text()).toContain('Hoch')
    await wrapper.find('#note-priority-filter').setValue('1')
    expect(wrapper.findAll('.note-card h2').map((h) => h.text())).toEqual(['Bücher zurückgeben'])
    await wrapper.find('#note-priority-filter').setValue('')
    await wrapper.find('#note-search').setValue('einleitung')
    expect(wrapper.findAll('.note-card h2').map((h) => h.text())).toEqual(['Referat gliedern'])
    await wrapper.find('#note-search').setValue('xyz')
    expect(wrapper.text()).toContain('Keine Notiz passt zur Suche.')
  })

  it('creates a note with title, text and priority', async () => {
    store.addNote.mockResolvedValue(undefined)
    const wrapper = await mountIt()
    await wrapper.find('[data-test="new-note"]').trigger('click')
    await wrapper.find('#note-title').setValue('Lernplan')
    await wrapper.find('#note-description').setValue('Mathe am Montag')
    await wrapper.find('#note-priority').setValue('4')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(store.addNote).toHaveBeenCalledWith({ title: 'Lernplan', description: 'Mathe am Montag', priority_id: 4 })
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
  })

  it('asks for title and text before saving', async () => {
    const wrapper = await mountIt()
    await wrapper.find('[data-test="new-note"]').trigger('click')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.text()).toContain('Bitte gib einen Titel ein.')
    expect(wrapper.text()).toContain('Bitte schreib etwas in die Notiz.')
    expect(store.addNote).not.toHaveBeenCalled()
  })

  it('edits a note and deletes one after asking', async () => {
    store.editNote.mockResolvedValue(undefined)
    store.removeNote.mockResolvedValue(undefined)
    const wrapper = await mountIt()
    await wrapper.find('button[title="Bearbeiten"]').trigger('click')
    expect(wrapper.find('#note-title').element.value).toBe('Referat gliedern')
    await wrapper.find('#note-title').setValue('Referat gliedern (neu)')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(store.editNote).toHaveBeenCalledWith(1, { title: 'Referat gliedern (neu)', description: 'Einleitung, drei Punkte, Schluss', priority_id: 3 })

    await wrapper.find('button[title="Löschen"]').trigger('click')
    expect(wrapper.find('[role="dialog"]').text()).toContain('Referat gliedern')
    await wrapper.find('[data-test="confirm-delete"]').trigger('click')
    await flushPromises()
    expect(store.removeNote).toHaveBeenCalledWith(1)
  })

  // FE13 review: a failed save shows in the open form; a failed load offers a retry, not the empty state
  it('shows a save error inside the form', async () => {
    store.addNote.mockRejectedValue({ response: { data: { message: 'Titel zu lang' } } })
    const wrapper = await mountIt()
    await wrapper.find('[data-test="new-note"]').trigger('click')
    await wrapper.find('#note-title').setValue('x')
    await wrapper.find('#note-description').setValue('y')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.find('[role="dialog"] [role="alert"]').text()).toBe('Titel zu lang')
  })

  it('offers a retry instead of the empty state when loading fails', async () => {
    store.notes = []
    store.getNotes.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(undefined)
    const wrapper = mount(NoteView, { attachTo: document.body })
    await flushPromises()
    expect(wrapper.find('.ui-empty').exists()).toBe(false)
    expect(wrapper.find('[role="alert"]').text()).toContain('Die Notizen konnten nicht geladen werden.')
    await wrapper.find('[data-test="retry"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('.ui-empty').exists()).toBe(true)
  })

  it('keeps the delete question open with the error when deleting fails', async () => {
    store.removeNote.mockRejectedValue({ response: { data: { message: 'Nicht erlaubt' } } })
    const wrapper = await mountIt()
    await wrapper.find('button[title="Löschen"]').trigger('click')
    await wrapper.find('[data-test="confirm-delete"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[role="dialog"] [role="alert"]').text()).toBe('Nicht erlaubt')
  })

  // the user's check (2026-12-15): the overview's newest notes open here
  it('opens the note named in ?note=', async () => {
    route.query = { note: '2' }
    const wrapper = await mountIt()
    expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
    expect(wrapper.find('[role="dialog"] input').element.value).toBe('Bücher zurückgeben')
  })

  it('opens nothing for an unknown ?note=', async () => {
    route.query = { note: '99' }
    const wrapper = await mountIt()
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
  })
})
