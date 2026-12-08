import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { reactive } from 'vue'

const chat = vi.hoisted(() => ({ editMessage: vi.fn(), deleteMessage: vi.fn(), sendTyping: vi.fn(), sendMessage: vi.fn(), deleteRoom: vi.fn(), isConnected: { value: true } }))
vi.mock('@/composables/useChat', () => ({ useChat: () => chat }))
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => reactive({ userId: 2 }) }))
vi.mock('@/stores/entities/documentStore', () => ({ useDocumentStore: () => ({ uploadDocument: vi.fn(), fetchDocument: vi.fn() }) }))

import ChatWindow from './ChatWindow.vue'

// #147 FE12 (frames 12-2, 11-2): the conversation's header, timeline and composer
describe('ChatWindow', () => {
  const member = (id, firstname) => ({ user_id: id, users: { user_id: id, firstname, lastname: 'X', username: firstname.toLowerCase() } })
  const room = { room_id: 5, name: 'Projekt Wetterstation', task_id: 9, created_by: 2, chat_room_users: [member(2, 'Anna'), member(7, 'Felix'), member(8, 'Lukas')] }
  const RouterLink = { name: 'RouterLink', props: ['to'], template: '<a class="router-link"><slot /></a>' }
  const mountIt = (props = {}) => mount(ChatWindow, {
    props: { room, messages: [], typingUsers: [], ...props },
    global: { stubs: { RouterLink, teleport: true } },
  })

  beforeEach(() => vi.clearAllMocks())

  it('names the room and its members and links a task chat to its task', () => {
    const window = mountIt()
    expect(window.find('h2').text()).toBe('Projekt Wetterstation')
    expect(window.find('.chat-window__members').text()).toBe('3 Mitglieder · Felix, Lukas und du')
    const link = window.findComponent(RouterLink)
    expect(link.props('to')).toEqual({ name: 'TaskDetail', params: { id: 9 } })
    expect(link.text()).toContain('Zur Aufgabe')
  })

  it('has no task link for a plain group', () => {
    expect(mountIt({ room: { ...room, task_id: null } }).findComponent(RouterLink).exists()).toBe(false)
  })

  it('shows the back button on phones only', async () => {
    expect(mountIt().find('[data-test="back"]').exists()).toBe(false)
    const window = mountIt({ phone: true })
    await window.find('[data-test="back"]').trigger('click')
    expect(window.emitted('back')).toHaveLength(1)
  })

  it('says who is typing, without oneself', () => {
    const window = mountIt({ typingUsers: [{ userId: 7, username: 'ffuchs' }, { userId: 2, username: 'alehrerin' }] })
    expect(window.find('.chat-window__typing').text()).toBe('ffuchs schreibt …')
  })

  it('separates the days and puts own messages on the right', () => {
    const at = (d, h) => new Date(2026, 10, d, h, 0).toISOString()
    const window = mountIt({ messages: [
      { message_id: 1, user_id: 7, message: 'gestern', created_at: at(18, 18), users: room.chat_room_users[1].users },
      { message_id: 2, user_id: 2, message: 'heute', created_at: at(19, 8), users: room.chat_room_users[0].users },
    ], now: new Date(2026, 10, 19, 10, 0) })
    expect(window.findAll('.chat-window__day').map((d) => d.text())).toEqual(['Gestern', 'Heute'])
    expect(window.findAll('.chat-msg').map((m) => m.classes().includes('is-own'))).toEqual([false, true])
  })
})
