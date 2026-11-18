import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import { makeRouter } from './dashboardTestUtils'

const { fetchMetrics } = vi.hoisted(() => ({ fetchMetrics: vi.fn() }))
vi.mock('@/api/metrics', () => ({ fetchMetrics }))
vi.mock('vue-chartjs', () => ({ Doughnut: { name: 'Doughnut', props: ['data', 'options', 'ariaLabel'], template: '<div class="doughnut-stub" />' } }))

import StatusDistributionChart from './StatusDistributionChart.vue'

// FA-32 (T38) and FA-31 (T83): the donut with its legend and the four metrics; #147 FE7
describe('StatusDistributionChart', () => {
  beforeEach(() => {
    fetchMetrics.mockImplementation((type) => Promise.resolve(type === 'status-distribution'
      // the backend's order: TODO, IN_PROGRESS, IN_REVIEW, COMPLETED, ON_HOLD, overdue
      ? { labels: ['Offen', 'In Bearbeitung', 'In Review', 'Abgeschlossen', 'In Wartestellung', 'Überfällig'], data: [3, 3, 2, 2, 1, 1], total: 12 }
      : { totalTasks: 12, completedTasks: 2, completionRate: 17, averageProgress: 41, overtasks: 1 }))
  })
  afterEach(() => {
    document.documentElement.removeAttribute('style')
    delete document.documentElement.dataset.theme
  })
  const mountIt = async () => {
    const wrapper = mount(StatusDistributionChart, { global: { plugins: [await makeRouter()] } })
    await flushPromises()
    return wrapper
  }

  it('lists the statuses in board order with their counts, overdue last, and the total in the middle', async () => {
    const wrapper = await mountIt()
    const legend = wrapper.findAll('.legend__item').map((i) => [i.find('.legend__label').text(), i.find('.legend__count').text()])
    expect(legend).toEqual([['Offen', '3'], ['In Arbeit', '3'], ['In Prüfung', '2'], ['Pausiert', '1'], ['Erledigt', '2'], ['Überfällig', '1']])
    expect(wrapper.find('.donut__total').text()).toContain('12')
    expect(wrapper.findComponent({ name: 'Doughnut' }).props('ariaLabel')).toBe('12 Aufgaben nach Status')
  })

  it('shows completion rate, average progress, overdue and total (T83)', async () => {
    const wrapper = await mountIt()
    const metrics = wrapper.findAll('.metric').map((m) => [m.find('dt').text(), m.find('dd').text()])
    expect(metrics).toEqual([['Abschlussquote', '17 %'], ['Ø Fortschritt', '41 %'], ['Überfällig', '1'], ['Gesamt', '12']])
  })

  it('opens the task list filtered by a status from the legend', async () => {
    const router = await makeRouter()
    const wrapper = mount(StatusDistributionChart, { global: { plugins: [router] } })
    await flushPromises()
    await wrapper.findAll('.legend__item')[1].trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.query.status).toBe('IN_PROGRESS')
  })

  it('colors the segments with the status tokens and follows the theme', async () => {
    document.documentElement.style.setProperty('--st-todo', '#5f6b7a')
    const wrapper = await mountIt()
    const colors = () => wrapper.findComponent({ name: 'Doughnut' }).props('data').datasets[0].backgroundColor
    expect(colors()[0]).toBe('#5f6b7a')
    document.documentElement.style.setProperty('--st-todo', '#9aa4b2')
    document.documentElement.dataset.theme = 'dark'
    await new Promise((resolve) => setTimeout(resolve))
    await nextTick()
    expect(colors()[0]).toBe('#9aa4b2')
  })

  // FE7 review: no task has the status OVERDUE; the list filters overdue by deadline
  it('opens the overdue tasks through the due filter and says how they are counted', async () => {
    const router = await makeRouter()
    const wrapper = mount(StatusDistributionChart, { global: { plugins: [router] } })
    await flushPromises()
    await wrapper.findAll('.legend__item')[5].trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.query).toEqual({ due: 'overdue' })
    expect(wrapper.find('.legend__note').text()).toBe('Überfällige Aufgaben zählen nur unter „Überfällig“.')
  })

  // FE7 review: the four figures don't pretend to be 0 when they failed to load
  it('says so when the figures fail to load', async () => {
    fetchMetrics.mockImplementation((type) => (type === 'task-progress'
      ? Promise.reject(new Error('500'))
      : Promise.resolve({ labels: [], data: [1, 0, 0, 0, 0, 0], total: 1 })))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const wrapper = await mountIt()
    expect(wrapper.find('.metrics').exists()).toBe(false)
    expect(wrapper.text()).toContain('Die Kennzahlen konnten nicht geladen werden.')
  })
})
