import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises, enableAutoUnmount } from '@vue/test-utils'

const chat = vi.hoisted(() => ({ connect: vi.fn(), joinRoom: vi.fn(), leaveRoom: vi.fn() }))
vi.mock('@/composables/useChat', () => ({ useChat: () => chat }))
// reactive like the real store, so the view follows its changes
vi.mock('@/stores/entities/chatStore', async () => {
  const { reactive } = await vi.importActual('vue')
  const store = reactive({})
  return { useChatStore: () => store }
})
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => ({ userId: 2 }) }))
const route = vi.hoisted(() => ({ query: {} }))
const router = vi.hoisted(() => ({ push: vi.fn() }))
vi.mock('vue-router', () => ({ useRoute: () => route, useRouter: () => router }))

import ChatView from './ChatView.vue'
import { useChatStore } from '@/stores/entities/chatStore'

const store = useChatStore()
// #160: each test's view goes, so its visibility listener goes with it
enableAutoUnmount(afterEach)

// #147 FE12: two panes, one at a time on phones; rooms stay subscribed
describe('ChatView', () => {
  const rooms = [{ room_id: 1, name: 'Eins', chat_room_users: [] }, { room_id: 2, name: 'Zwei', chat_room_users: [] }]
  const stubs = { ChatRoomList: { name: 'ChatRoomList', template: '<div class="list-stub" />' }, ChatWindow: { name: 'ChatWindow', props: ['room', 'phone'], template: '<div class="window-stub" />' } }
  beforeEach(() => {
    vi.clearAllMocks()
    route.query = { room: '1' }
    Object.assign(store, {
      rooms, activeRoomId: null, messagesByRoom: {}, unreadByRoom: {}, typingUsers: {}, isLoadingRooms: false, isLoadingMessages: false,
      getRooms: vi.fn(), selectRoom: vi.fn(async (id) => { store.activeRoomId = id }), closeRoom: vi.fn(() => { store.activeRoomId = null }),
      readOpenRoom: vi.fn(),
    })
  })
  afterEach(() => { delete window.matchMedia })

  it('opens the room in the address next to the list', async () => {
    const view = mount(ChatView, { global: { stubs } })
    await flushPromises()
    expect(store.selectRoom).toHaveBeenCalledWith(1)
    expect(view.find('.list-stub').exists()).toBe(true)
    expect(view.findComponent({ name: 'ChatWindow' }).props('room')).toMatchObject({ room_id: 1 })
  })

  // FE12 review: leaving a room's channel stopped its new messages and unread counts
  it('keeps the rooms subscribed when switching and leaving', async () => {
    const view = mount(ChatView, { global: { stubs } })
    await flushPromises()
    view.findComponent({ name: 'ChatRoomList' }).vm.$emit('select', 2)
    await flushPromises()
    view.unmount()
    expect(chat.leaveRoom).not.toHaveBeenCalled()
  })

  it('shows one pane at a time on phones, the list after back', async () => {
    window.matchMedia = vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
    const view = mount(ChatView, { global: { stubs } })
    await flushPromises()
    expect(view.find('.list-stub').exists()).toBe(false)
    expect(view.findComponent({ name: 'ChatWindow' }).props('phone')).toBe(true)
    view.findComponent({ name: 'ChatWindow' }).vm.$emit('back')
    await flushPromises()
    expect(view.find('.list-stub').exists()).toBe(true)
    expect(view.find('.window-stub').exists()).toBe(false)
    expect(router.push).toHaveBeenCalledWith({ query: {} })
  })

  // #160 RT2 (P4): a room read while the tab was hidden is read on return
  it('reads the open room when the tab becomes visible, until it unmounts', async () => {
    let visibility = 'hidden'
    const spy = vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility)
    const view = mount(ChatView, { global: { stubs } })
    await flushPromises()

    document.dispatchEvent(new Event('visibilitychange'))
    expect(store.readOpenRoom).not.toHaveBeenCalled()
    visibility = 'visible'
    document.dispatchEvent(new Event('visibilitychange'))
    expect(store.readOpenRoom).toHaveBeenCalledTimes(1)

    view.unmount()
    document.dispatchEvent(new Event('visibilitychange'))
    expect(store.readOpenRoom).toHaveBeenCalledTimes(1)
    // RT2 review: away from the chat, no room counts as open
    expect(store.closeRoom).toHaveBeenCalled()
    spy.mockRestore()
  })
})
