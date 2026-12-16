import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const documentStore = vi.hoisted(() => ({ fetchDocument: vi.fn(), fetchDocumentBinary: vi.fn() }))
vi.mock('@/stores/entities/documentStore', () => ({ useDocumentStore: () => documentStore }))

import ChatMessage from './ChatMessage.vue'

// #147 FE12 (frames 12-2, 11-2): compact bubbles, own ones on the right in
// primary; a document as a file card (decision K12)
describe('ChatMessage', () => {
  const now = new Date(2026, 10, 19, 10, 0)
  const users = { user_id: 7, firstname: 'Felix', lastname: 'Fuchs', username: 'ffuchs' }
  const message = (extra) => ({ message_id: 4, user_id: 7, message: 'Ich würde den Wert verwerfen.', created_at: new Date(2026, 10, 19, 8, 52).toISOString(), users, ...extra })

  it("shows another's message with name, avatar and time at the start of a run", () => {
    const bubble = mount(ChatMessage, { props: { message: message(), own: false, first: true, now } })
    expect(bubble.classes()).not.toContain('is-own')
    expect(bubble.find('.chat-msg__author').text()).toBe('Felix Fuchs')
    expect(bubble.find('.chat-msg__time').text()).toBe('08:52')
    expect(bubble.find('.chat-msg__text').text()).toBe('Ich würde den Wert verwerfen.')
    expect(bubble.find('[data-test="edit"]').exists()).toBe(false)
  })

  it('shows an own message on the right without a name, with edit and delete', async () => {
    const bubble = mount(ChatMessage, { props: { message: message({ user_id: 2 }), own: true, first: true, now } })
    expect(bubble.classes()).toContain('is-own')
    expect(bubble.find('.chat-msg__author').exists()).toBe(false)
    await bubble.find('[data-test="edit"]').trigger('click')
    await bubble.find('textarea').setValue('Neu')
    await bubble.find('form').trigger('submit')
    expect(bubble.emitted('edit')[0]).toEqual([4, 'Neu'])
    await bubble.find('[data-test="delete"]').trigger('click')
    expect(bubble.emitted('delete')[0]).toEqual([4])
  })

  it('shows a sent document as a file card with name and size and downloads it', async () => {
    documentStore.fetchDocument.mockResolvedValue({ document_id: 12, name: 'schaltplan_v2.pdf', file_size: 421888 })
    documentStore.fetchDocumentBinary.mockResolvedValue({ data: new Blob(['x']), headers: {} })
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:x')
    globalThis.URL.revokeObjectURL = vi.fn()
    const bubble = mount(ChatMessage, { props: { message: message({ message: 'schaltplan_v2.pdf', file_path: 'document:12' }), own: false, first: true, now } })
    await flushPromises()
    const card = bubble.find('.chat-file')
    expect(card.text()).toContain('schaltplan_v2.pdf')
    expect(card.text()).toContain('412 KB')
    // the name is the card's, not a second text bubble
    expect(bubble.find('.chat-msg__text').exists()).toBe(false)
    await card.find('button').trigger('click')
    await flushPromises()
    expect(documentStore.fetchDocumentBinary).toHaveBeenCalledWith(12)
  })

  // #160 RT2: "Gelesen" next to the own message's time, or alone inside a run
  it('says "Gelesen" under an own message the other person has read', () => {
    const last = mount(ChatMessage, { props: { message: message({ user_id: 2 }), own: true, last: true, seen: true, now } })
    expect(last.find('.chat-msg__time').text()).toBe('08:52 · Gelesen')
    const inside = mount(ChatMessage, { props: { message: message({ user_id: 2 }), own: true, last: false, seen: true, now } })
    expect(inside.find('.chat-msg__time').text()).toBe('Gelesen')
    const unseen = mount(ChatMessage, { props: { message: message({ user_id: 2 }), own: true, last: false, now } })
    expect(unseen.find('.chat-msg__time').exists()).toBe(false)
  })
})
