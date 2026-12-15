import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { reactive } from 'vue'

const admin = vi.hoisted(() => ({
  fetchUsers: vi.fn(), fetchRoles: vi.fn(), fetchPermissions: vi.fn(), deleteUser: vi.fn(), fetchMyRoles: vi.fn(),
  assignRole: vi.fn(), removeRole: vi.fn(), assignPermission: vi.fn(), removePermission: vi.fn(),
  resetTwoFactor: vi.fn(),
}))
vi.mock('@/stores/entities/adminStore', () => ({ useAdminStore: () => admin }))
const auth = reactive({ isAdmin: true, userRole: 'admin', userId: 1 })
vi.mock('@/stores/authStore.js', () => ({ useAuthStore: () => auth }))

import AdminView from './AdminView.vue'

const users = [
  { user_id: 1, firstname: 'Max', lastname: 'Admin', email: 'max@htl.at', user_roles: [] },
  { user_id: 4, firstname: 'Felix', lastname: 'Fuchs', email: 'felix@htl.at', user_roles: [] },
]
const stubs = {
  UserAccountForm: { name: 'UserAccountForm', props: ['user'], emits: ['saved', 'cancel'], template: '<div class="account-form-stub" />' },
  SystemConfiguration: { name: 'SystemConfiguration', props: ['roles', 'permissions', 'loadFailed'], template: '<div class="system-config-stub" />' },
}
const mountView = async () => {
  const wrapper = mount(AdminView, { global: { stubs } })
  await flushPromises()
  return wrapper
}
const card = (wrapper, name) => wrapper.findAll('.user-card').find((c) => c.text().includes(name))
// #147 FE15: the tabs Konten, Rollen & Rechte and (Superuser) Systemkonfiguration
const tab = (wrapper, label) => wrapper.findAll('[role="tab"]').find((b) => b.text() === label).trigger('click')

// T75 (UC-30, decision Q17) and T77 (UC-40, decision Q18), M35
describe('AdminView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    auth.userRole = 'admin'
    admin.fetchUsers.mockResolvedValue(users)
    admin.fetchRoles.mockResolvedValue([])
    admin.fetchPermissions.mockResolvedValue([])
    admin.fetchMyRoles.mockResolvedValue(['Admin'])
  })

  describe('Benutzerverwaltung', () => {
    it('opens the form for a new account and reloads the list after saving', async () => {
      const wrapper = await mountView()

      await wrapper.find('.btn-new-user').trigger('click')
      const form = wrapper.findComponent({ name: 'UserAccountForm' })
      expect(form.props('user')).toBeNull()

      form.vm.$emit('saved', { user_id: 9 })
      await flushPromises()
      expect(admin.fetchUsers).toHaveBeenCalledTimes(2)
      expect(wrapper.findComponent({ name: 'UserAccountForm' }).exists()).toBe(false)
    })

    // #179 (finding 6): the list names the roles in the app's language
    it("names each user's roles in the app's language", async () => {
      admin.fetchUsers.mockResolvedValue([
        { user_id: 2, firstname: 'Anna', lastname: 'Lehrerin', email: 'anna@htl.at', user_roles: [{ role_id: 3, roles: { name: 'Teacher' } }, { role_id: 2, roles: { name: 'Student' } }] },
      ])
      const wrapper = await mountView()
      expect(card(wrapper, 'Anna').find('.user-card__roles').text()).toBe('Lehrer, Schüler')
    })

    it("edits the selected user's account", async () => {
      const wrapper = await mountView()

      await card(wrapper, 'Felix').trigger('click')
      await wrapper.find('.btn-edit-user').trigger('click')

      expect(wrapper.findComponent({ name: 'UserAccountForm' }).props('user')).toMatchObject({ user_id: 4 })
    })

    it('deletes an account only after confirming', async () => {
      admin.deleteUser.mockResolvedValue({})
      const wrapper = await mountView()
      await card(wrapper, 'Felix').trigger('click')

      await wrapper.find('.btn-delete-user').trigger('click')
      expect(admin.deleteUser).not.toHaveBeenCalled()
      expect(wrapper.find('.delete-confirm').text()).toContain('Felix Fuchs')

      await wrapper.find('.btn-confirm-delete').trigger('click')
      await flushPromises()
      expect(admin.deleteUser).toHaveBeenCalledWith(4)
      expect(admin.fetchUsers).toHaveBeenCalledTimes(2)
      expect(wrapper.find('.details-section').exists()).toBe(false)
    })

    // #179 (finding 2, D6): the 2FA reset from the account card
    describe('2FA reset', () => {
      const withTwoFactor = [
        { ...users[0], two_factor_enabled: true },
        { ...users[1], two_factor_enabled: true },
      ]

      it("resets a person's 2FA after the question and says so", async () => {
        admin.fetchUsers.mockResolvedValue(withTwoFactor)
        admin.resetTwoFactor.mockResolvedValue(undefined)
        const wrapper = await mountView()
        await card(wrapper, 'Felix').trigger('click')

        await wrapper.find('.btn-reset-two-factor').trigger('click')
        expect(admin.resetTwoFactor).not.toHaveBeenCalled()
        await wrapper.find('.btn-confirm-two-factor').trigger('click')
        await flushPromises()

        expect(admin.resetTwoFactor).toHaveBeenCalledWith(4)
        expect(admin.fetchUsers).toHaveBeenCalledTimes(2)
        expect(wrapper.find('.account-notice').text()).toBe('Die Zwei-Faktor-Anmeldung von Felix Fuchs ist zurückgesetzt.')
      })

      it('offers no reset for the own account', async () => {
        admin.fetchUsers.mockResolvedValue(withTwoFactor)
        const wrapper = await mountView()
        await card(wrapper, 'Max').trigger('click')
        expect(wrapper.find('.btn-reset-two-factor').exists()).toBe(false)
      })

      it('says when the reset fails', async () => {
        admin.fetchUsers.mockResolvedValue(withTwoFactor)
        admin.resetTwoFactor.mockRejectedValue(new Error('offline'))
        const wrapper = await mountView()
        await card(wrapper, 'Felix').trigger('click')
        await wrapper.find('.btn-reset-two-factor').trigger('click')
        await wrapper.find('.btn-confirm-two-factor').trigger('click')
        await flushPromises()

        expect(wrapper.find('.account-error').text()).toBe('Die Zwei-Faktor-Anmeldung konnte nicht zurückgesetzt werden.')
        expect(wrapper.find('.account-notice').exists()).toBe(false)
      })
    })

    // review M35: the deletion stands even if the list fails to reload
    it('reports a deletion that worked even when the list fails to reload', async () => {
      admin.deleteUser.mockResolvedValue({})
      const wrapper = await mountView()
      await card(wrapper, 'Felix').trigger('click')
      admin.fetchUsers.mockRejectedValue(new Error('offline'))

      await wrapper.find('.btn-delete-user').trigger('click')
      await wrapper.find('.btn-confirm-delete').trigger('click')
      await flushPromises()

      expect(wrapper.find('.account-error').text()).toBe(
        'Das Konto wurde gelöscht, die Liste konnte aber nicht neu geladen werden.',
      )
    })

    // review: the cards are keyed by the user, so a half-filled form doesn't
    // carry over (before the split, selectUser cleared it)
    it('starts the next user with an empty role choice', async () => {
      admin.fetchRoles.mockResolvedValue([{ role_id: 2, name: 'Student' }])
      const wrapper = await mountView()
      await tab(wrapper, 'Rollen & Rechte')
      await card(wrapper, 'Felix').trigger('click')
      await wrapper.find('#role-select').setValue('2')

      await card(wrapper, 'Max').trigger('click')

      expect(wrapper.find('#role-select').element.value).toBe('')
    })

    it('offers no delete for the own account', async () => {
      const wrapper = await mountView()

      await card(wrapper, 'Max').trigger('click')

      expect(wrapper.find('.btn-delete-user').exists()).toBe(false)
    })
  })

  // #147 FE15: the account on one tab, roles and permissions on the next
  it('shows the account on Konten and roles and permissions on Rollen & Rechte', async () => {
    const wrapper = await mountView()
    expect(wrapper.find('[role="tab"][aria-selected="true"]').text()).toBe('Konten')
    await card(wrapper, 'Felix').trigger('click')
    expect(wrapper.find('.btn-edit-user').exists()).toBe(true)
    expect(wrapper.find('#role-select').exists()).toBe(false)
    await tab(wrapper, 'Rollen & Rechte')
    expect(wrapper.find('#role-select').exists()).toBe(true)
    expect(wrapper.find('#permission-select').exists()).toBe(true)
    expect(wrapper.find('.btn-edit-user').exists()).toBe(false)
    // the selected user stays across the tabs
    expect(wrapper.find('.details-section h2').text()).toContain('Felix Fuchs')
  })

  it('says when the users could not be loaded and loads again', async () => {
    admin.fetchUsers.mockRejectedValueOnce(new Error('offline'))
    const wrapper = await mountView()
    expect(wrapper.find('[role="alert"]').text()).toContain('Die Benutzer konnten nicht geladen werden.')
    await wrapper.find('[data-test="retry"]').trigger('click')
    await flushPromises()
    expect(wrapper.findAll('.user-card')).toHaveLength(2)
  })

  describe('Systemkonfiguration', () => {
    it('is a tab for the Superuser only', async () => {
      const asAdmin = await mountView()
      expect(asAdmin.find('[data-tab="system"]').exists()).toBe(false)

      // review M35: any of the user's roles counts, not only the first one
      admin.fetchMyRoles.mockResolvedValue(['Admin', 'Superuser'])
      const asSuperuser = await mountView()
      await asSuperuser.find('[data-tab="system"]').trigger('click')

      expect(asSuperuser.findComponent({ name: 'SystemConfiguration' }).exists()).toBe(true)
      expect(asSuperuser.find('.users-section').exists()).toBe(false)
    })

    // follow-up review: the configuration's data doesn't hang on the user list
    it('gets the roles even when the user list fails, and loads again on retry', async () => {
      admin.fetchMyRoles.mockResolvedValue(['Superuser'])
      admin.fetchUsers.mockRejectedValue(new Error('offline'))
      admin.fetchRoles.mockResolvedValue([{ role_id: 2, name: 'Student' }])
      const wrapper = await mountView()
      await wrapper.find('[data-tab="system"]').trigger('click')
      const config = wrapper.findComponent({ name: 'SystemConfiguration' })
      expect(config.props('roles')).toEqual([{ role_id: 2, name: 'Student' }])
      expect(config.props('loadFailed')).toBe(false)

      admin.fetchRoles.mockRejectedValueOnce(new Error('offline'))
      config.vm.$emit('retry')
      await flushPromises()
      expect(admin.fetchRoles).toHaveBeenCalledTimes(2)
      expect(wrapper.findComponent({ name: 'SystemConfiguration' }).props('loadFailed')).toBe(true)
    })
  })

  // FE15 review: a change that worked stays a success when only the reload fails
  it('reports a role that was assigned even when the list fails to reload', async () => {
    admin.fetchRoles.mockResolvedValue([{ role_id: 2, name: 'Student' }])
    admin.assignRole.mockResolvedValue({})
    const wrapper = await mountView()
    await tab(wrapper, 'Rollen & Rechte')
    await card(wrapper, 'Felix').trigger('click')
    admin.fetchUsers.mockRejectedValue(new Error('offline'))
    await wrapper.find('#role-select').setValue('2')
    await wrapper.find('.btn-add').trigger('click')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').text()).toBe('Gespeichert, die Liste konnte aber nicht neu geladen werden.')
    expect(wrapper.find('#role-select').element.value).toBe('')
  })
})
