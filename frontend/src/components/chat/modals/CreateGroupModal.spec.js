import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises, config } from '@vue/test-utils'

const chatStore = vi.hoisted(() => ({ createRoom: vi.fn() }))
vi.mock('@/stores/entities/chatStore', () => ({ useChatStore: () => chatStore }))

import CreateGroupModal from './CreateGroupModal.vue'

config.global.stubs = { ...config.global.stubs, teleport: true }

const stubs = { ChatPeoplePicker: { name: 'ChatPeoplePicker', props: ['modelValue'], template: '<div />' } }

// #147 follow-up: the group's members are added through the server (REST)
// and awaited, not invited over the socket without an answer
describe('CreateGroupModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    chatStore.createRoom.mockResolvedValue({ room_id: 5 })
  })

  it('creates the group with its members and reports the room', async () => {
    const wrapper = mount(CreateGroupModal, { global: { stubs } })
    await wrapper.find('input').setValue('Projektgruppe')
    wrapper.findComponent({ name: 'ChatPeoplePicker' }).vm.$emit('update:modelValue', [7, 9])
    await flushPromises()
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(chatStore.createRoom).toHaveBeenCalledWith({ name: 'Projektgruppe', is_private: false }, [7, 9])
    expect(wrapper.emitted('created')).toEqual([[{ room_id: 5 }]])
  })

  // follow-up review: the group exists, so the dialog says who is missing and
  // offers the room, not a second create
  it('names the members who could not be added and opens the group', async () => {
    chatStore.createRoom.mockResolvedValue({ room_id: 5, failedMemberIds: [9] })
    const wrapper = mount(CreateGroupModal, { global: { stubs } })
    await wrapper.find('input').setValue('Projektgruppe')
    wrapper.findComponent({ name: 'ChatPeoplePicker' }).vm.$emit('update:modelValue', [7, 9])
    await flushPromises()
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.emitted('created')).toBeUndefined()
    expect(wrapper.find('[role="alert"]').text()).toContain('1')
    const buttons = wrapper.findAll('button').map((b) => b.text())
    expect(buttons).not.toContain('Gruppe erstellen')
    await wrapper.findAll('button').find((b) => b.text() === 'Zur Gruppe').trigger('click')
    expect(wrapper.emitted('created')).toEqual([[{ room_id: 5, failedMemberIds: [9] }]])
    expect(chatStore.createRoom).toHaveBeenCalledTimes(1)
  })

  it('asks for a name first', async () => {
    const wrapper = mount(CreateGroupModal, { global: { stubs } })
    await wrapper.find('form').trigger('submit')
    expect(chatStore.createRoom).not.toHaveBeenCalled()
  })
})
