import { describe, it, expect, afterEach } from 'vitest'
import { mount, config } from '@vue/test-utils'
import TaskMemberRemoveDialog from './TaskMemberRemoveDialog.vue'

config.global.stubs = { ...config.global.stubs, teleport: true }

// asks before a member is removed from a task; #147 FE10: a UiDialog
describe('TaskMemberRemoveDialog', () => {
  const member = { user_id: 3, firstname: 'Lena', lastname: 'Berger' }
  const mountIt = () => mount(TaskMemberRemoveDialog, { props: { member }, attachTo: document.body })
  afterEach(() => { document.body.innerHTML = '' })

  it('names the member and confirms', async () => {
    const wrapper = mountIt()

    expect(wrapper.find('h2').text()).toBe('Mitglied entfernen?')
    expect(wrapper.find('strong').text()).toBe('Lena Berger')
    await wrapper.find('[data-test="confirm-remove"]').trigger('click')
    expect(wrapper.emitted('confirm')).toHaveLength(1)
  })

  it('cancels on the button and beside the dialog, not inside it', async () => {
    const wrapper = mountIt()

    await wrapper.find('[data-test="cancel"]').trigger('click')
    await wrapper.find('.ui-dialog-backdrop').trigger('mousedown')
    await wrapper.find('[role="dialog"]').trigger('mousedown')

    expect(wrapper.emitted('cancel')).toHaveLength(2)
  })
})
