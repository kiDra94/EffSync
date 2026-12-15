import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const userStore = vi.hoisted(() => ({ fetchMyPermissions: vi.fn() }))
vi.mock('@/stores/entities/userStore', () => ({ useUserStore: () => userStore }))

import PermissionsDetailView from './PermissionsDetailView.vue'

// T76 (UC-31): the own roles, direct permissions with their validity and the
// permissions from the roles. #147 FE15: both languages, states as chips
describe('PermissionsDetailView', () => {
  const data = {
    userId: 2,
    roles: [{ role_id: 2, name: 'Teacher', permissions: [{ name: 'create_tasks' }, { name: 'grade_documents' }] }],
    directPermissions: [
      { name: 'manage_users', description: 'Konten verwalten', valid_from: '2026-11-01T00:00:00Z', valid_to: '2026-12-31T00:00:00Z', status: 'VALID' },
      { name: 'view_audit_log', description: 'Audit-Log', valid_from: '2026-01-01T00:00:00Z', valid_to: '2026-02-01T00:00:00Z', status: 'EXPIRED' },
      { name: 'manage_classes', description: '', valid_from: '2027-01-01T00:00:00Z', valid_to: null, status: 'NOT_YET_VALID' },
    ],
    rolePermissions: [{ name: 'create_tasks', description: 'Aufgaben anlegen' }],
  }
  beforeEach(() => vi.clearAllMocks())

  it('shows the roles, the direct permissions with their state and the role permissions', async () => {
    userStore.fetchMyPermissions.mockResolvedValue({ data })
    const wrapper = mount(PermissionsDetailView)
    await flushPromises()
    expect(wrapper.find('h1').text()).toBe('Meine Rechte')
    // #179 (finding 6): the role in the app's language
    expect(wrapper.find('.perm-roles h3').text()).toBe('Lehrer')
    expect(wrapper.find('.perm-roles').text()).toContain('create_tasks')
    const direct = wrapper.findAll('.perm-direct li')
    expect(direct.map((li) => li.find('.perm-state').text())).toEqual(['Gültig', 'Abgelaufen', 'Noch nicht gültig'])
    expect(direct[2].text()).toContain('unbefristet')
    expect(wrapper.find('.perm-summary').text()).toContain('1 gültig')
    expect(wrapper.find('.perm-from-roles').text()).toContain('Aufgaben anlegen')
  })

  it('says when there are no direct permissions', async () => {
    userStore.fetchMyPermissions.mockResolvedValue({ data: { ...data, directPermissions: [] } })
    const wrapper = mount(PermissionsDetailView)
    await flushPromises()
    expect(wrapper.find('.perm-direct').text()).toContain('Keine direkten Rechte')
  })

  it('shows the error and loads again', async () => {
    userStore.fetchMyPermissions.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ data })
    const wrapper = mount(PermissionsDetailView)
    await flushPromises()
    expect(wrapper.find('[role="alert"]').text()).toContain('Deine Rechte konnten nicht geladen werden.')
    await wrapper.find('[data-test="retry"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('.perm-roles').exists()).toBe(true)
  })

  // FE15 review: the same words as the admin card for a permission without dates
  it('shows a permission without dates as unlimited', async () => {
    userStore.fetchMyPermissions.mockResolvedValue({ data: { ...data, directPermissions: [{ name: 'x', valid_from: null, valid_to: null, status: 'VALID' }] } })
    const wrapper = mount(PermissionsDetailView)
    await flushPromises()
    expect(wrapper.find('.perm-direct li').text()).toContain('Unbefristet')
  })
})
