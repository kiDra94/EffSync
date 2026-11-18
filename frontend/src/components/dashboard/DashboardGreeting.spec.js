import { mount, flushPromises, enableAutoUnmount } from '@vue/test-utils'
import DashboardGreeting from './DashboardGreeting.vue'
import { makeRouter } from './dashboardTestUtils'
import { useAuthStore } from '@/stores/authStore'

// #147 FE7: the greeting with the date line and P1 (08_…:280, F8): the quick
// actions "Neue Aufgabe" and "Chat öffnen" on the dashboard
// the shared clock (useNow) runs while any component uses it: unmount after each test
enableAutoUnmount(afterEach)

describe('DashboardGreeting', () => {
  const mountAt = async (hour, props = {}) => {
    useAuthStore.mockReturnValue({ userDetails: { firstname: 'Anna', username: 'alehrerin' }, userRole: 'teacher' })
    const router = await makeRouter()
    const wrapper = mount(DashboardGreeting, { props: { now: new Date(2026, 10, 17, hour, 0), ...props }, global: { plugins: [router] } })
    return { wrapper, router }
  }

  it('greets by the time of day with the first name, and gives the date', async () => {
    expect((await mountAt(8)).wrapper.find('h1').text()).toBe('Guten Morgen, Anna')
    expect((await mountAt(14)).wrapper.find('h1').text()).toBe('Hallo, Anna')
    expect((await mountAt(20)).wrapper.find('h1').text()).toBe('Guten Abend, Anna')
    expect((await mountAt(8)).wrapper.find('.greeting__sub').text()).toContain('Dienstag, 17. November')
  })

  it('tells a teacher how many submissions wait for a grade', async () => {
    const { wrapper } = await mountAt(8, { toGrade: 3 })
    expect(wrapper.find('.greeting__sub').text()).toBe('Dienstag, 17. November · 3 Abgaben warten auf deine Bewertung')
    const none = (await mountAt(8, { toGrade: 0 })).wrapper
    expect(none.find('.greeting__sub').text()).toBe('Dienstag, 17. November')
  })

  it('has both quick actions (P1)', async () => {
    const { wrapper } = await mountAt(8)
    const actions = wrapper.findAll('.greeting__actions button').map((b) => b.text())
    expect(actions).toEqual(['Neue Aufgabe', 'Chat öffnen'])
  })

  it('opens the task form with "Neue Aufgabe" (P1, UC-10)', async () => {
    const { wrapper, router } = await mountAt(8)
    await wrapper.findAll('.greeting__actions button')[0].trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('TaskList')
    expect(router.currentRoute.value.query.new).toBe('1')
  })

  it('opens the chat with "Chat öffnen" (P1)', async () => {
    const { wrapper, router } = await mountAt(8)
    await wrapper.findAll('.greeting__actions button')[1].trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('Chat')
  })

  // FE7 review: an open dashboard follows the shared clock (useNow)
  it('changes the greeting when the time of day changes', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 17, 10, 59))
    useAuthStore.mockReturnValue({ userDetails: { firstname: 'Anna' }, userRole: 'teacher' })
    const wrapper = mount(DashboardGreeting, { global: { plugins: [await makeRouter()] } })
    expect(wrapper.find('h1').text()).toBe('Guten Morgen, Anna')
    vi.advanceTimersByTime(2 * 60 * 1000)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('h1').text()).toBe('Hallo, Anna')
    vi.useRealTimers()
  })
})
