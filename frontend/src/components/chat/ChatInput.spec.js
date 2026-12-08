import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const chat = vi.hoisted(() => ({ sendMessage: vi.fn() }))
vi.mock('@/composables/useChat', () => ({ useChat: () => chat }))
const documentStore = vi.hoisted(() => ({ uploadDocument: vi.fn(), deleteDocument: vi.fn() }))
vi.mock('@/stores/entities/documentStore', () => ({ useDocumentStore: () => documentStore }))

import ChatInput from './ChatInput.vue'

// #147 FE12 (frame 12-2): the composer; a file goes out as a document (K12)
describe('ChatInput', () => {
  beforeEach(() => vi.clearAllMocks())
  const mountIt = () => mount(ChatInput, { props: { roomId: 5, roomName: 'Projekt Wetterstation' } })
  const pick = async (input, file) => {
    Object.defineProperty(input.element, 'files', { value: [file], configurable: true })
    await input.trigger('change')
    await flushPromises()
  }

  it('sends the text with Enter and keeps Shift+Enter for a new line', async () => {
    chat.sendMessage.mockResolvedValue(true)
    const input = mountIt()
    const field = input.find('textarea')
    expect(field.attributes('placeholder')).toBe('Nachricht an Projekt Wetterstation')
    await field.setValue('Hallo')
    await field.trigger('keydown', { key: 'Enter', shiftKey: true })
    expect(chat.sendMessage).not.toHaveBeenCalled()
    await field.trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(chat.sendMessage).toHaveBeenCalledWith(5, 'Hallo')
    expect(field.element.value).toBe('')
  })

  it('uploads a file and sends it as document:<id>', async () => {
    documentStore.uploadDocument.mockResolvedValue({ document_id: 12 })
    chat.sendMessage.mockResolvedValue(true)
    const input = mountIt()
    await pick(input.find('input[type="file"]'), new File(['%PDF'], 'plan.pdf', { type: 'application/pdf' }))
    expect(chat.sendMessage).toHaveBeenCalledWith(5, 'plan.pdf', 'document:12')
  })

  // FE12 review: a refused attachment says so and takes its upload back
  it('reports a refused attachment and deletes its upload', async () => {
    documentStore.uploadDocument.mockResolvedValue({ document_id: 12 })
    chat.sendMessage.mockResolvedValue(false)
    documentStore.deleteDocument.mockResolvedValue(undefined)
    const input = mountIt()
    await pick(input.find('input[type="file"]'), new File(['%PDF'], 'plan.pdf', { type: 'application/pdf' }))
    expect(input.find('[role="alert"]').text()).toBe('Die Nachricht konnte nicht gesendet werden. Bitte versuch es noch einmal.')
    expect(documentStore.deleteDocument).toHaveBeenCalledWith(12)
  })

  it('refuses a file of a type the documents page refuses, without uploading', async () => {
    const input = mountIt()
    await pick(input.find('input[type="file"]'), new File(['x'], 'virus.exe'))
    expect(input.find('[role="alert"]').exists()).toBe(true)
    expect(documentStore.uploadDocument).not.toHaveBeenCalled()
  })
})
