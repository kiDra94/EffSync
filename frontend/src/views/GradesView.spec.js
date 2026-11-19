import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises, config } from '@vue/test-utils'

const documents = vi.hoisted(() => ({ fetchMyGrades: vi.fn() }))
vi.mock('@/stores/entities/documentStore', () => ({ useDocumentStore: () => documents }))

import GradesView from './GradesView.vue'

config.global.stubs = { ...config.global.stubs, teleport: true }

// UC-13 "Note einsehen" (M27): the student's grades; #147 FE13: cards, a
// detail dialog and an empty state that says when grades appear
describe('GradesView', () => {
  beforeEach(() => vi.clearAllMocks())
  afterEach(() => { document.body.innerHTML = '' })
  const grade = { document_id: 3, name: 'Referat.pdf', grade: '2', task_title: 'Mathe Projekt', feedback: 'Gut gegliedert, Quellen fehlen.', graded_at: '2026-11-02T10:00:00Z', graded_by: { firstname: 'Anna', lastname: 'Lehrerin' }, file_size: 2048 }

  it("lists the student's graded documents with grade, task and teacher", async () => {
    documents.fetchMyGrades.mockResolvedValue([grade])
    const wrapper = mount(GradesView, { attachTo: document.body })
    await flushPromises()

    const card = wrapper.find('.grade-card')
    expect(card.find('.grade-card__name').text()).toBe('Referat.pdf')
    expect(card.find('.grade-card__value').text()).toBe('2')
    expect(card.text()).toContain('Mathe Projekt')
    expect(card.text()).toContain('Anna Lehrerin')
  })

  it('opens the whole feedback in a dialog', async () => {
    documents.fetchMyGrades.mockResolvedValue([grade])
    const wrapper = mount(GradesView, { attachTo: document.body })
    await flushPromises()
    await wrapper.find('.grade-card').trigger('click')
    expect(wrapper.find('[role="dialog"]').text()).toContain('Gut gegliedert, Quellen fehlen.')
  })

  it('says so when there are no grades yet', async () => {
    documents.fetchMyGrades.mockResolvedValue([])
    const wrapper = mount(GradesView)
    await flushPromises()

    expect(wrapper.find('.ui-empty').text()).toContain('Noch keine Bewertungen.')
    expect(wrapper.find('.ui-empty').text()).toContain('Sobald eine Lehrkraft eine Abgabe von dir bewertet')
  })

  it('offers a retry when loading fails', async () => {
    documents.fetchMyGrades.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([])
    const wrapper = mount(GradesView)
    await flushPromises()

    expect(wrapper.find('[role="alert"]').text()).toContain('Die Bewertungen konnten nicht geladen werden.')
    await wrapper.find('[data-test="retry"]').trigger('click')
    await flushPromises()

    expect(documents.fetchMyGrades).toHaveBeenCalledTimes(2)
    expect(wrapper.find('.ui-empty').exists()).toBe(true)
  })
})
