import { mount, config } from '@vue/test-utils'
import TaskDeleteDialog from './TaskDeleteDialog.vue'

config.global.stubs = { ...config.global.stubs, teleport: true }

// T109 (07_…:216): deleting a task needs its exact title; #147 FE10
describe('TaskDeleteDialog', () => {
  const mountIt = () => mount(TaskDeleteDialog, { props: { task: { task_id: 7, title: 'Referat Netzwerke' } }, attachTo: document.body })
  afterEach(() => { document.body.innerHTML = '' })
  const deleteButton = (wrapper) => wrapper.find('[data-test="delete"]')

  it('keeps the delete button disabled until the exact title is typed', async () => {
    const wrapper = mountIt()
    expect(wrapper.find('h2').text()).toBe('Aufgabe löschen?')
    expect(deleteButton(wrapper).attributes('disabled')).toBeDefined()
    await wrapper.find('#confirm-title').setValue('Referat')
    expect(deleteButton(wrapper).attributes('disabled')).toBeDefined()
    await wrapper.find('#confirm-title').setValue('Referat Netzwerke')
    expect(deleteButton(wrapper).attributes('disabled')).toBeUndefined()
    await deleteButton(wrapper).trigger('click')
    expect(wrapper.emitted('delete')).toHaveLength(1)
  })

  it('compares case-sensitively', async () => {
    const wrapper = mountIt()
    await wrapper.find('#confirm-title').setValue('referat netzwerke')
    expect(deleteButton(wrapper).attributes('disabled')).toBeDefined()
  })

  it('names the task and warns that it can\'t be undone, and closes with Abbrechen', async () => {
    const wrapper = mountIt()
    expect(wrapper.text()).toContain('Referat Netzwerke')
    expect(wrapper.text()).toContain('Das lässt sich nicht rückgängig machen.')
    await wrapper.find('[data-test="cancel"]').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
})
