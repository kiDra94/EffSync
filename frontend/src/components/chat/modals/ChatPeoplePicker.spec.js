import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

vi.mock('@/stores/entities/chatStore', () => ({
  useChatStore: () => ({
    getUsers: vi.fn().mockResolvedValue([
      { user_id: 2, firstname: 'Anna', lastname: 'Lehrerin', username: 'alehrerin' },
      { user_id: 7, firstname: 'Felix', lastname: 'Fuchs', username: 'ffuchs' },
      { user_id: 8, firstname: 'Laura', lastname: 'Gruber', username: 'lgruber' },
    ]),
  }),
}))
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => ({ userId: 2 }) }))

import ChatPeoplePicker from './ChatPeoplePicker.vue'

// #147 FE12: the people for a new chat, without oneself, searchable
describe('ChatPeoplePicker', () => {
  it('leaves out the signed-in user and filters by name', async () => {
    const picker = mount(ChatPeoplePicker)
    await flushPromises()
    expect(picker.findAll('.people__name').map((n) => n.text())).toEqual(['Felix Fuchsffuchs', 'Laura Gruberlgruber'])
    await picker.find('input').setValue('lau')
    expect(picker.findAll('.people__item')).toHaveLength(1)
    await picker.find('.people__item').trigger('click')
    expect(picker.emitted('pick')[0][0]).toMatchObject({ user_id: 8 })
  })

  it('ticks several people for a group', async () => {
    const picker = mount(ChatPeoplePicker, { props: { multiple: true, modelValue: [7], 'onUpdate:modelValue': (v) => picker.setProps({ modelValue: v }) } })
    await flushPromises()
    await picker.findAll('.people__item')[1].trigger('click')
    expect(picker.props('modelValue')).toEqual([7, 8])
    expect(picker.findAll('.people__item')[0].attributes('aria-pressed')).toBe('true')
  })
})
