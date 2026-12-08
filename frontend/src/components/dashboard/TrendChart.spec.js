import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'

const { fetchMetrics } = vi.hoisted(() => ({ fetchMetrics: vi.fn() }))
vi.mock('@/api/metrics', () => ({ fetchMetrics }))
// jsdom has no canvas: the chart is a stub that keeps its data
vi.mock('vue-chartjs', () => ({ Line: { name: 'Line', props: ['data', 'options', 'ariaLabel'], template: '<div class="line-stub" />' } }))

import TrendChart from './TrendChart.vue'

// FA-33 (T37): created and completed tasks per week or month; #147 FE7
describe('TrendChart', () => {
  beforeEach(() => fetchMetrics.mockResolvedValue({ labels: ['KW 45', 'KW 46'], created: [2, 0], completed: [0, 1] }))
  afterEach(() => {
    document.documentElement.removeAttribute('style')
    delete document.documentElement.dataset.theme
  })

  it('loads the weekly trends and reloads monthly with the segmented control', async () => {
    const wrapper = mount(TrendChart)
    await flushPromises()
    expect(fetchMetrics).toHaveBeenCalledWith('trends', { period: 'week' })
    const line = wrapper.findComponent({ name: 'Line' })
    expect(line.props('data').labels).toEqual(['KW 45', 'KW 46'])
    expect(line.props('data').datasets.map((d) => d.label)).toEqual(['Erstellt', 'Erledigt'])
    expect(line.props('ariaLabel')).toBe('Erstellte und erledigte Aufgaben im Zeitverlauf')

    const options = wrapper.findAll('[role="radio"]')
    expect(options.map((o) => o.text())).toEqual(['Wöchentlich', 'Monatlich'])
    await options[1].trigger('click')
    await flushPromises()
    expect(fetchMetrics).toHaveBeenLastCalledWith('trends', { period: 'month' })
  })

  it('keeps the data of the last chosen period', async () => {
    let answerWeek
    fetchMetrics
      .mockImplementationOnce(() => new Promise((resolve) => (answerWeek = resolve)))
      .mockResolvedValueOnce({ labels: ['Nov 2026'], created: [5], completed: [1] })
    const wrapper = mount(TrendChart)
    await wrapper.findAll('[role="radio"]')[1].trigger('click')
    await flushPromises()
    answerWeek({ labels: ['KW 46'], created: [1], completed: [0] })
    await flushPromises()
    expect(wrapper.findComponent({ name: 'Line' }).props('data').labels).toEqual(['Nov 2026'])
  })

  it('takes its colors from the tokens and follows the theme (T131)', async () => {
    document.documentElement.style.setProperty('--primary', '#0047ab')
    document.documentElement.style.setProperty('--st-done', '#1d7a3e')
    const wrapper = mount(TrendChart)
    await flushPromises()
    const colors = () => wrapper.findComponent({ name: 'Line' }).props('data').datasets.map((d) => d.borderColor)
    expect(colors()).toEqual(['#0047ab', '#1d7a3e'])

    document.documentElement.style.setProperty('--primary', '#8ab4f8')
    document.documentElement.dataset.theme = 'dark'
    await new Promise((resolve) => setTimeout(resolve))
    await nextTick()
    expect(colors()[0]).toBe('#8ab4f8')
  })
})
