import { describe, it, expect, afterEach } from 'vitest'
import { mount, config } from '@vue/test-utils'
import UiNameConfirmDialog from './UiNameConfirmDialog.vue'

config.global.stubs = { ...config.global.stubs, teleport: true }

// #147 FE14: deleting needs the exact name (as T109), case-sensitive
describe('UiNameConfirmDialog', () => {
  afterEach(() => { document.body.innerHTML = '' })
  const mountIt = (props = {}) => mount(UiNameConfirmDialog, {
    props: { title: 'Klasse löschen?', text: 'Die Klasse wird gelöscht.', name: '5AHITM', ...props }, attachTo: document.body,
  })

  it('enables the button only for the exact name', async () => {
    const dialog = mountIt()
    const button = () => dialog.find('[data-test="confirm-delete"]')
    expect(button().attributes('disabled')).toBeDefined()
    await dialog.find('#confirm-name').setValue('5ahitm')
    expect(button().attributes('disabled')).toBeDefined()
    await dialog.find('#confirm-name').setValue('5AHITM')
    await button().trigger('click')
    expect(dialog.emitted('confirm')).toHaveLength(1)
  })

  it('asks for "löschen" without a name and shows an error', async () => {
    const dialog = mountIt({ name: '', error: 'wird noch verwendet' })
    expect(dialog.find('label').text()).toContain('„löschen“')
    expect(dialog.find('[role="alert"]').text()).toBe('wird noch verwendet')
  })

  // FE14 review: Enter while the request runs doesn't send a second one
  it('ignores Enter while busy', async () => {
    const dialog = mountIt({ busy: true })
    await dialog.find('#confirm-name').setValue('5AHITM')
    await dialog.find('#confirm-name').trigger('keydown', { key: 'Enter' })
    expect(dialog.emitted('confirm')).toBeUndefined()
  })
})
