import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

vi.mock('@/stores/entities/schoolStores', async () => {
  const { reactive } = await vi.importActual('vue')
  const store = reactive({
    current: null, assignable: { students: [], teachers: [] }, catalog: { error: null },
    open: vi.fn(), loadAssignable: vi.fn(), setStudents: vi.fn(), setTeachers: vi.fn(),
  })
  return { useClassStore: () => store }
})
const auth = vi.hoisted(() => ({ userId: 2, isAdmin: false }))
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => auth }))
vi.mock('@/stores/entities/chatStore', () => ({ useChatStore: () => ({ openClassChat: vi.fn() }) }))
vi.mock('vue-router', () => ({ useRoute: () => ({ params: { id: '1' } }), useRouter: () => ({ push: vi.fn(), back: vi.fn() }) }))

import ClassDetail from './ClassDetail.vue'
import { useClassStore } from '@/stores/entities/schoolStores'

const person = (user_id, firstname, extra = {}) => ({ user_id, firstname, lastname: 'X', ...extra })
const CLASS = {
  class_id: 1, name: '4AHIF', department: { name: 'Informatik' }, head_teacher: person(2, 'Anna'),
  students: [person(7, 'Felix'), person(8, 'Laura')], teachers: [person(2, 'Anna')], schedule: null,
}

// UC-20 (decision D2): the class's members; a teacher of the class changes
// them, everyone else reads. #147 FE14: tabs, avatars, the member editor
describe('ClassDetail', () => {
  const store = useClassStore()
  const mountIt = async () => {
    store.open.mockImplementation(async () => { store.current = structuredClone(CLASS) })
    const wrapper = mount(ClassDetail, { global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } } })
    await flushPromises()
    return wrapper
  }
  const tab = async (wrapper, label) => {
    await wrapper.findAll('[role="tab"]').find((b) => b.text().startsWith(label)).trigger('click')
  }
  beforeEach(() => {
    vi.clearAllMocks()
    Object.assign(auth, { userId: 2, isAdmin: false })
    store.assignable = { students: [person(7, 'Felix'), person(8, 'Laura'), person(9, 'David', { class_id: 3 })], teachers: [person(2, 'Anna')] }
    store.loadAssignable.mockResolvedValue(undefined)
    store.setStudents.mockResolvedValue(undefined)
  })

  it('shows the class with its department, head teacher and members', async () => {
    const wrapper = await mountIt()
    expect(wrapper.find('h1').text()).toBe('4AHIF')
    expect(wrapper.text()).toContain('Informatik')
    await tab(wrapper, 'Schüler')
    expect(wrapper.findAll('.member-list__name').map((n) => n.text())).toEqual(['Felix X', 'Laura X'])
  })

  it('lets a teacher of the class add and remove students', async () => {
    const wrapper = await mountIt()
    await tab(wrapper, 'Schüler')
    await wrapper.find('[data-test="edit-members"]').trigger('click')
    await flushPromises()
    const box = (name) => wrapper.findAll('.member-editor label').find((l) => l.text().includes(name)).find('input')
    expect(wrapper.find('.member-editor').text()).toContain('wechselt die Klasse')
    await box('Laura').setValue(false)
    await box('David').setValue(true)
    await wrapper.find('[data-test="save-members"]').trigger('click')
    await flushPromises()
    expect(store.setStudents).toHaveBeenCalledWith(1, [7, 9])
  })

  it('is read-only for a teacher of another class', async () => {
    auth.userId = 5
    const wrapper = await mountIt()
    await tab(wrapper, 'Schüler')
    expect(wrapper.find('[data-test="edit-members"]').exists()).toBe(false)
    await tab(wrapper, 'Lehrkräfte')
    expect(wrapper.find('[data-test="edit-members"]').exists()).toBe(false)
  })

  it('lets an admin edit any class', async () => {
    Object.assign(auth, { userId: 1, isAdmin: true })
    const wrapper = await mountIt()
    await tab(wrapper, 'Lehrkräfte')
    expect(wrapper.find('[data-test="edit-members"]').exists()).toBe(true)
  })

  // FE14 review: tabs work with the arrow keys; a missing class isn't "loading" forever
  it('moves between the tabs with the arrow keys', async () => {
    const wrapper = await mountIt()
    const tabs = () => wrapper.findAll('[role="tab"]')
    await tabs()[0].trigger('keydown', { key: 'ArrowRight' })
    expect(tabs()[1].attributes('aria-selected')).toBe('true')
    await tabs()[1].trigger('keydown', { key: 'End' })
    expect(tabs()[3].attributes('aria-selected')).toBe('true')
    await tabs()[3].trigger('keydown', { key: 'ArrowRight' })
    expect(tabs()[0].attributes('aria-selected')).toBe('true')
    expect(wrapper.find('[role="tabpanel"]').attributes('id')).toBe(tabs()[0].attributes('aria-controls'))
    expect(wrapper.find('[role="tabpanel"]').attributes('aria-labelledby')).toBe(tabs()[0].attributes('id'))
  })

  it('says the class was not found instead of loading forever', async () => {
    store.open.mockImplementation(async () => { store.catalog.error = { key: 'school.error.classNotFound' }; throw new Error('404') })
    const wrapper = mount(ClassDetail, { global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } } })
    await flushPromises()
    expect(wrapper.find('h1').text()).toBe('Klasse nicht gefunden')
    store.catalog.error = null
  })
})
