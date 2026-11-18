import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import UiMenu from './UiMenu.vue'

// FE3 (C7): a menu button with arrow keys, the keyboard path for drag and drop
describe('UiMenu', () => {
  const items = [
    { id: 'edit', label: 'Bearbeiten' },
    { id: 'template', label: 'Als Vorlage speichern', disabled: true },
    { id: 'delete', label: 'Löschen', danger: true },
  ]
  const mountIt = () => mount(UiMenu, { props: { label: 'Weitere Aktionen', items }, attachTo: document.body })
  afterEach(() => { document.body.innerHTML = '' })

  it('is a closed menu button', () => {
    const button = mountIt().find('button')
    expect(button.attributes('aria-haspopup')).toBe('menu')
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(button.attributes('aria-label')).toBe('Weitere Aktionen')
  })

  it('opens with the first item focused', async () => {
    const wrapper = mountIt()
    await wrapper.find('button').trigger('click')
    await nextTick()
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)
    expect(document.activeElement.textContent.trim()).toBe('Bearbeiten')
  })

  it('moves with the arrows, skips disabled items and wraps', async () => {
    const wrapper = mountIt()
    await wrapper.find('button').trigger('click')
    await nextTick()
    const menu = wrapper.find('[role="menu"]')
    await menu.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement.textContent.trim()).toBe('Löschen')
    await menu.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement.textContent.trim()).toBe('Bearbeiten')
    await menu.trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement.textContent.trim()).toBe('Löschen')
  })

  it('selects with Enter, closes and gives the focus back', async () => {
    const wrapper = mountIt()
    await wrapper.find('button').trigger('click')
    await nextTick()
    await wrapper.find('[role="menu"]').trigger('keydown', { key: 'ArrowDown' })
    await wrapper.find('[role="menu"]').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('select')[0]).toEqual(['delete'])
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
    expect(document.activeElement).toBe(wrapper.find('button').element)
  })

  it('keeps Escape inside the menu, so a surrounding dialog stays open', async () => {
    const outer = vi.fn()
    document.body.addEventListener('keydown', outer)
    const wrapper = mountIt()
    await wrapper.find('button').trigger('click')
    await wrapper.find('[role="menu"]').trigger('keydown', { key: 'Escape' })
    expect(outer).not.toHaveBeenCalled()
    document.body.removeEventListener('keydown', outer)
  })

  it('selects the focused item also after the items changed', async () => {
    const wrapper = mountIt()
    await wrapper.setProps({ items: [...items].reverse() })
    await wrapper.find('button').trigger('click')
    await nextTick()
    expect(document.activeElement.textContent.trim()).toBe('Löschen')
    await wrapper.find('[role="menu"]').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('select')[0]).toEqual(['delete'])
  })

  it('closes with Escape and on a click outside', async () => {
    const wrapper = mountIt()
    await wrapper.find('button').trigger('click')
    await wrapper.find('[role="menu"]').trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
    await wrapper.find('button').trigger('click')
    document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  })

  // #147 FE8: the toolbar's filters are menus that look like chips and show the choice
  it('looks like a filter chip and marks the chosen item', async () => {
    const wrapper = mount(UiMenu, {
      props: { label: 'Priorität', text: 'Hoch', chip: true, active: true,
        items: [{ id: 'all', label: 'Alle', checked: false }, { id: 3, label: 'Hoch', checked: true }] },
      slots: { icon: '<svg class="icon-stub" />' },
      attachTo: document.body,
    })
    const button = wrapper.find('.ui-menu__button')
    expect(button.classes()).toEqual(expect.arrayContaining(['ui-chip-btn', 'is-on']))
    expect(button.find('.icon-stub').exists()).toBe(true)
    expect(button.find('.lucide-chevron-down').exists()).toBe(true)
    expect(button.attributes('aria-label')).toBe('Priorität: Hoch')
    await button.trigger('click')
    const items = wrapper.findAll('[role="menuitemradio"]')
    expect(items.map((i) => i.attributes('aria-checked'))).toEqual(['false', 'true'])
    wrapper.unmount()
  })
})
