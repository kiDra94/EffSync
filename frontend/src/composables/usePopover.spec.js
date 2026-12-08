import { mount } from '@vue/test-utils'
import { usePopover } from './usePopover'

// #147 FE5: the notification and account menus open and close the same way
describe('usePopover', () => {
  const Host = {
    setup: () => usePopover(),
    template: `<div ref="root" @keydown="onKeydown"><button ref="trigger" @click="toggle">open</button>
      <div v-if="open" class="pop"><button class="inner">x</button></div></div>`,
  }
  afterEach(() => { document.body.innerHTML = '' })

  it('opens and closes with its button', async () => {
    const wrapper = mount(Host, { attachTo: document.body })
    await wrapper.find('button').trigger('click')
    expect(wrapper.find('.pop').exists()).toBe(true)
    await wrapper.find('button').trigger('click')
    expect(wrapper.find('.pop').exists()).toBe(false)
  })

  it('closes with Escape and gives the focus back to the button', async () => {
    const wrapper = mount(Host, { attachTo: document.body })
    await wrapper.find('button').trigger('click')
    wrapper.find('.inner').element.focus()
    await wrapper.find('.inner').trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('.pop').exists()).toBe(false)
    expect(document.activeElement).toBe(wrapper.find('button').element)
  })

  it('closes on a click outside, without taking the focus', async () => {
    const wrapper = mount(Host, { attachTo: document.body })
    const outside = document.createElement('input')
    document.body.appendChild(outside)
    await wrapper.find('button').trigger('click')
    outside.focus()
    outside.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.pop').exists()).toBe(false)
    expect(document.activeElement).toBe(outside)
  })
})
