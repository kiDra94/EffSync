import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises, config } from '@vue/test-utils'

vi.mock('@/stores/entities/templateStore', async () => {
  const { reactive } = await vi.importActual('vue')
  const store = reactive({ templates: [], getTemplates: vi.fn(), addTemplate: vi.fn(), editTemplate: vi.fn(), removeTemplate: vi.fn() })
  return { useTemplateStore: () => store }
})

import TemplateView from './TemplateView.vue'
import { useTemplateStore } from '@/stores/entities/templateStore'

config.global.stubs = { ...config.global.stubs, teleport: true }

// T110 (M18, decision H2): templates are a name and a description; #147
// FE13: cards, the form and the delete question as dialogs, an empty state
describe('TemplateView', () => {
  const store = useTemplateStore()
  const mountIt = async (list) => {
    store.templates = list
    store.getTemplates.mockResolvedValue(undefined)
    const wrapper = mount(TemplateView, { attachTo: document.body })
    await flushPromises()
    return wrapper
  }
  beforeEach(() => vi.clearAllMocks())
  afterEach(() => { document.body.innerHTML = '' })

  it('says how to start without templates', async () => {
    const wrapper = await mountIt([])
    expect(wrapper.find('.ui-empty').text()).toContain('Noch keine Vorlagen.')
    expect(wrapper.find('.ui-empty').text()).toContain('Speichere wiederkehrende Aufgaben als Vorlage')
  })

  it('creates a template from the form', async () => {
    store.addTemplate.mockResolvedValue(undefined)
    const wrapper = await mountIt([])
    await wrapper.find('[data-test="new-template"]').trigger('click')
    await wrapper.find('#name').setValue('Wöchentliche Hausübung')
    await wrapper.find('#description').setValue('Kapitel lesen und zusammenfassen')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(store.addTemplate).toHaveBeenCalledWith({ name: 'Wöchentliche Hausübung', description: 'Kapitel lesen und zusammenfassen' })
  })

  it('deletes a template once its exact name is typed', async () => {
    store.removeTemplate.mockResolvedValue(undefined)
    const wrapper = await mountIt([{ template_id: 3, name: 'Laborbericht', description: 'Messwerte' }])
    expect(wrapper.find('.template-card h2').text()).toBe('Laborbericht')
    await wrapper.find('button[title="Löschen"]').trigger('click')
    const confirm = () => wrapper.find('[data-test="confirm-delete"]')
    expect(confirm().attributes('disabled')).toBeDefined()
    await wrapper.find('#confirm-template-name').setValue('laborbericht')
    expect(confirm().attributes('disabled')).toBeDefined()
    await wrapper.find('#confirm-template-name').setValue('Laborbericht')
    await confirm().trigger('click')
    await flushPromises()
    expect(store.removeTemplate).toHaveBeenCalledWith(3)
  })

  // FE13 review: errors in the dialogs, a retry instead of the empty state
  it('shows a save error inside the form and a load error with retry', async () => {
    store.addTemplate.mockRejectedValue({ response: { data: { message: 'Name schon vergeben' } } })
    const wrapper = await mountIt([])
    await wrapper.find('[data-test="new-template"]').trigger('click')
    await wrapper.find('#name').setValue('Laborbericht')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.find('[role="dialog"] [role="alert"]').text()).toBe('Name schon vergeben')

    store.getTemplates.mockRejectedValueOnce(new Error('offline'))
    store.templates = []
    const failed = mount(TemplateView, { attachTo: document.body })
    await flushPromises()
    expect(failed.find('.ui-empty').exists()).toBe(false)
    expect(failed.find('[data-test="retry"]').exists()).toBe(true)
  })

  it('asks for the word "löschen" for a template without a name', async () => {
    const wrapper = await mountIt([{ template_id: 5, name: '', description: '' }])
    await wrapper.find('button[title="Löschen"]').trigger('click')
    expect(wrapper.find('[data-test="confirm-delete"]').attributes('disabled')).toBeDefined()
    await wrapper.find('#confirm-template-name').setValue('löschen')
    expect(wrapper.find('[data-test="confirm-delete"]').attributes('disabled')).toBeUndefined()
  })
})
