import { describe, it, expect, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import UserRolesCard from './UserRolesCard.vue'

const roles = [{ role_id: 1, name: 'Superuser' }, { role_id: 2, name: 'Student' }, { role_id: 3, name: 'Teacher' }]
const max = { user_id: 1, user_roles: [{ role_id: 1, roles: { name: 'Superuser' } }] }
const felix = { user_id: 4, user_roles: [{ role_id: 2, roles: { name: 'Student' } }] }

// UC-31 (Definition of done: out of AdminView): a user's roles
describe('UserRolesCard', () => {
  it('lists the roles and removes one', async () => {
    const wrapper = mount(UserRolesCard, { props: { user: felix, roles, users: [max, felix], busy: false } })

    expect(wrapper.find('h3').text()).toContain('(1)')
    // #179 (finding 6): in the app's language, not the database's name
    expect(wrapper.find('.role-name').text()).toBe('Schüler')
    expect(wrapper.find('.btn-remove').attributes('aria-label')).toBe('Rolle Schüler entfernen')
    expect(wrapper.findAll('select option').map((o) => o.text()).slice(1)).toEqual(['Superuser', 'Schüler', 'Lehrer'])
    await wrapper.find('.btn-remove').trigger('click')
    expect(wrapper.emitted('remove')).toEqual([[2]])
  })

  it('keeps the last Superuser or Admin', () => {
    const wrapper = mount(UserRolesCard, { props: { user: max, roles, users: [max, felix], busy: false } })

    expect(wrapper.find('.btn-remove').attributes('disabled')).toBeDefined()
    expect(wrapper.find('.btn-remove').attributes('title')).toBe('Es muss mindestens eine Person mit der Rolle Superuser geben.')
  })

  it('adds the chosen role and clears the choice once it is added', async () => {
    const onAdd = vi.fn().mockResolvedValue(true)
    const wrapper = mount(UserRolesCard, { props: { user: felix, roles, users: [max, felix], busy: false, onAdd } })

    expect(wrapper.find('.btn-add').attributes('disabled')).toBeDefined()
    await wrapper.find('select').setValue('3')
    await wrapper.find('.btn-add').trigger('click')
    await flushPromises()

    expect(onAdd).toHaveBeenCalledWith(3)
    expect(wrapper.find('select').element.value).toBe('')
  })

  // review: as before the split, a failed add keeps the choice for a retry
  it('keeps the choice when adding fails', async () => {
    const onAdd = vi.fn().mockResolvedValue(false)
    const wrapper = mount(UserRolesCard, { props: { user: felix, roles, users: [max, felix], busy: false, onAdd } })

    await wrapper.find('select').setValue('3')
    await wrapper.find('.btn-add').trigger('click')
    await flushPromises()

    expect(wrapper.find('select').element.value).toBe('3')
  })

  // FE15 review: the reason a role stays is visible, not only in a tooltip
  it('says visibly why the last holder keeps the role', () => {
    const user = { user_id: 1, user_roles: [{ role_id: 1, roles: { name: 'Superuser' } }] }
    const wrapper = mount(UserRolesCard, { props: { user, roles: [], users: [user], onAdd: vi.fn() } })
    expect(wrapper.find('.role-hint').text()).toBe('Es muss mindestens eine Person mit der Rolle Superuser geben.')
  })
})
