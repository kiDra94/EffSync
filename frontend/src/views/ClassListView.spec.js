import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises, config } from '@vue/test-utils'

vi.mock('@/stores/entities/schoolStores', async () => {
  const { reactive } = await vi.importActual('vue')
  const catalog = reactive({ items: [], loading: false, error: null, load: vi.fn(), add: vi.fn(), edit: vi.fn(), remove: vi.fn() })
  const classes = reactive({ catalog, assignable: { students: [], teachers: [{ user_id: 2, firstname: 'Anna', lastname: 'Lehrerin' }] }, loadAssignable: vi.fn() })
  const simple = reactive({ items: [{ department_id: 1, name: 'Informatik' }], load: vi.fn() })
  const schedules = reactive({ items: [{ schedule_id: 4, name: 'Semester 2026' }], load: vi.fn() })
  return { useClassStore: () => classes, useDepartmentStore: () => simple, useScheduleStore: () => schedules }
})
const auth = vi.hoisted(() => ({ isAdmin: true }))
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => auth }))
const router = vi.hoisted(() => ({ push: vi.fn() }))
vi.mock('vue-router', () => ({ useRouter: () => router }))

import ClassListView from './ClassListView.vue'
import { useClassStore } from '@/stores/entities/schoolStores'

config.global.stubs = { ...config.global.stubs, teleport: true }

// UC-20, M36: the classes; admins create, edit and delete (after typing the
// name), teachers open them. #147 FE14
describe('ClassListView', () => {
  const store = useClassStore()
  const CLASSES = [{ class_id: 1, name: '4AHIF', department: { name: 'Informatik' }, head_teacher: { firstname: 'Anna', lastname: 'Lehrerin' }, student_count: 21, teacher_count: 6 }]
  const mountIt = async (items = CLASSES) => {
    store.catalog.items = items
    store.catalog.load.mockResolvedValue(undefined)
    const wrapper = mount(ClassListView, { attachTo: document.body })
    await flushPromises()
    return wrapper
  }
  beforeEach(() => { vi.clearAllMocks(); auth.isAdmin = true })
  afterEach(() => { document.body.innerHTML = '' })

  it('shows each class as a card that opens it', async () => {
    const wrapper = await mountIt()
    const card = wrapper.find('.class-card')
    expect(card.text()).toContain('4AHIF')
    expect(card.text()).toContain('Informatik')
    expect(card.text()).toContain('21')
    await card.find('.class-card__open').trigger('click')
    expect(router.push).toHaveBeenCalledWith({ name: 'ClassDetail', params: { id: 1 } })
  })

  it('lets an admin create a class with department, form teacher and schedule', async () => {
    store.catalog.add.mockResolvedValue(undefined)
    const wrapper = await mountIt([])
    expect(wrapper.find('.ui-empty').text()).toContain('Noch keine Klassen.')
    await wrapper.find('[data-test="new-class"]').trigger('click')
    await flushPromises()
    await wrapper.find('#class-name').setValue('1AHIF')
    await wrapper.find('#class-department').setValue('1')
    await wrapper.find('#class-head').setValue('2')
    await wrapper.find('#class-schedule').setValue('4')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(store.catalog.add).toHaveBeenCalledWith({ name: '1AHIF', department_id: 1, head_teacher_id: 2, schedule_id: 4 })
  })

  it('deletes a class only after its exact name is typed', async () => {
    store.catalog.remove.mockResolvedValue(undefined)
    const wrapper = await mountIt()
    await wrapper.find('button[title="Löschen"]').trigger('click')
    await wrapper.find('#confirm-name').setValue('4AHIF')
    await wrapper.find('[data-test="confirm-delete"]').trigger('click')
    await flushPromises()
    expect(store.catalog.remove).toHaveBeenCalledWith(1)
  })

  it('offers teachers no create, edit or delete', async () => {
    auth.isAdmin = false
    const wrapper = await mountIt()
    expect(wrapper.find('[data-test="new-class"]').exists()).toBe(false)
    expect(wrapper.find('button[title="Bearbeiten"]').exists()).toBe(false)
    expect(wrapper.find('button[title="Löschen"]').exists()).toBe(false)
  })
})
