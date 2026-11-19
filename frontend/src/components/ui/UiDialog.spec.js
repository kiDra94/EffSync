import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import UiDialog from './UiDialog.vue'

// FE3 (C7): a modal dialog that keeps the focus and gives it back
describe('UiDialog', () => {
  let trigger
  beforeEach(() => {
    trigger = document.createElement('button')
    document.body.appendChild(trigger)
    trigger.focus()
  })
  afterEach(() => {
    trigger.remove()
    document.body.innerHTML = ''
  })

  const mountIt = (open = true) => mount(UiDialog, {
    props: { open, title: 'Aufgabe löschen' },
    slots: { default: '<input id="first" /><button id="last">Löschen</button>' },
    attachTo: document.body,
  })
  const dialog = () => document.querySelector('[role="dialog"]')

  // #147 FE5: the "Mehr" sheet is the same dialog, at the bottom edge
  it('sits at the bottom edge as a sheet with placement="bottom"', async () => {
    mount(UiDialog, { props: { open: true, title: 'Mehr', placement: 'bottom' }, attachTo: document.body })
    await nextTick()
    expect(dialog().classList).toContain('ui-dialog--bottom')
    expect(document.querySelector('.ui-dialog-backdrop').classList).toContain('ui-dialog-backdrop--bottom')
  })

  it('renders nothing while closed', () => {
    mountIt(false)
    expect(dialog()).toBeNull()
  })

  it('is a modal dialog named by its title', async () => {
    mountIt()
    await nextTick()
    expect(dialog().getAttribute('aria-modal')).toBe('true')
    const titleId = dialog().getAttribute('aria-labelledby')
    expect(document.getElementById(titleId).textContent).toBe('Aufgabe löschen')
  })

  it('moves the focus inside on open', async () => {
    mountIt()
    await nextTick()
    await nextTick()
    expect(dialog().contains(document.activeElement)).toBe(true)
  })

  it('keeps Tab inside: from the last element back to the first and the other way', async () => {
    mountIt()
    await nextTick()
    const focusable = [...dialog().querySelectorAll('button, input')]
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    last.focus()
    dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    expect(document.activeElement).toBe(first)
    dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }))
    expect(document.activeElement).toBe(last)
  })

  it('keeps Tab inside also when the dialog itself has the focus', async () => {
    mountIt()
    await nextTick()
    const focusable = [...dialog().querySelectorAll('button, input')]
    dialog().focus()
    dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }))
    expect(document.activeElement).toBe(focusable[focusable.length - 1])
    dialog().focus()
    dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    expect(document.activeElement).toBe(focusable[0])
  })

  it('closes with Escape and with the close button', async () => {
    const wrapper = mountIt()
    await nextTick()
    dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(wrapper.emitted('update:open')[0]).toEqual([false])
    document.querySelector('[aria-label="Schließen"]').click()
    expect(wrapper.emitted('update:open')[1]).toEqual([false])
  })

  // FE10 review: a form dialog must not close over half-written text
  it('keeps a form dialog open on Escape from a field', async () => {
    const wrapper = mount(UiDialog, {
      props: { open: true, title: 'Neue Aufgabe', keepOnFieldEscape: true },
      slots: { default: '<textarea id="text"></textarea><button id="ok">OK</button>' },
      attachTo: document.body,
    })
    await nextTick()
    document.getElementById('text').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(wrapper.emitted('update:open')).toBeUndefined()
    document.getElementById('ok').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(wrapper.emitted('update:open')[0]).toEqual([false])
  })

  it('gives the focus back when it closes', async () => {
    const wrapper = mountIt()
    await nextTick()
    await wrapper.setProps({ open: false })
    await nextTick()
    expect(document.activeElement).toBe(trigger)
  })
})
