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

  // #160 RT2 (READ_TRACKING_GOALS.md P3): "Gelesen" in direct chats only
  describe('read receipt', () => {
    const at = (m) => new Date(2026, 10, 19, 9, m).toISOString()
    const messages = [
      { message_id: 10, user_id: 2, message: 'eins', created_at: at(0) },
      { message_id: 11, user_id: 7, message: 'zwei', created_at: at(1) },
      { message_id: 12, user_id: 2, message: 'drei', created_at: at(2) },
      { message_id: 13, user_id: 2, message: 'vier', created_at: at(3) },
    ]
    const direct = (marker) => ({ room_id: 6, name: null, is_private: true, direct_chat_hash: 'direct_2_7', created_by: 2,
      chat_room_users: [{ ...member(2, 'Anna'), last_read_message_id: 13 }, { ...member(7, 'Felix'), last_read_message_id: marker }] })
    const seen = (window) => window.findAll('.chat-msg').map((m) => m.find('[data-test="seen"]').exists())

    it("marks the own newest message the other person has read", () => {
      expect(seen(mountIt({ room: direct(12), messages, now: new Date(2026, 10, 19, 10, 0) }))).toEqual([false, false, true, false])
      expect(seen(mountIt({ room: direct(13), messages, now: new Date(2026, 10, 19, 10, 0) }))).toEqual([false, false, false, true])
    })

    it('marks nothing before the other person has read an own message', () => {
      expect(seen(mountIt({ room: direct(null), messages }))).toEqual([false, false, false, false])
      expect(seen(mountIt({ room: direct(9), messages }))).toEqual([false, false, false, false])
    })

    it('follows a new read marker', async () => {
      const room = reactive(direct(10))
      const window = mountIt({ room, messages })
      expect(seen(window)).toEqual([true, false, false, false])
      room.chat_room_users[1].last_read_message_id = 13
      await window.vm.$nextTick()
      expect(seen(window)).toEqual([false, false, false, true])
    })

    it('shows no receipt in a group', () => {
      const group = { ...room, chat_room_users: room.chat_room_users.map((m) => ({ ...m, last_read_message_id: 13 })) }
      expect(seen(mountIt({ room: group, messages }))).toEqual([false, false, false, false])
    })
  })
})
