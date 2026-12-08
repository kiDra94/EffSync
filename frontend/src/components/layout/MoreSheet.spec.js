import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import MoreSheet from './MoreSheet.vue'
import { makeRouter, signInAs } from './shellTestUtils'

// FE5 (decision Q12): everything that isn't in the bottom bar
describe('MoreSheet', () => {
  afterEach(() => { document.body.innerHTML = '' })

  const mountAs = async (role) => {
    signInAs(role)
    const router = makeRouter()
    await router.isReady()
    const wrapper = mount(MoreSheet, { props: { open: true }, global: { plugins: [router] }, attachTo: document.body })
    await flushPromises()
    return { wrapper, router }
  }
  const labels = () => [...document.querySelectorAll('.more-sheet a')].map((a) => a.textContent.trim())

  it('lists the areas that are not in the bottom bar, per role', async () => {
    await mountAs('student')
    expect(labels()).toEqual(['Dokumente', 'Notizen', 'Vorlagen', 'Stundenplan', 'Noten'])
    document.body.innerHTML = ''
    await mountAs('admin')
    expect(labels()).toEqual(expect.arrayContaining(['Klassen', 'Benutzer & Rechte', 'Audit-Log']))
  })

  it('closes with Escape and gives the focus back to "Mehr"', async () => {
    const more = document.createElement('button')
    document.body.appendChild(more)
    more.focus()
    const { wrapper } = await mountAs('student')
    await nextTick()
    document.querySelector('[role="dialog"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(wrapper.emitted('update:open')[0]).toEqual([false])
    await wrapper.setProps({ open: false })
    await nextTick()
    expect(document.activeElement).toBe(more)
  })

  it('closes after choosing an area', async () => {
    const { wrapper, router } = await mountAs('student')
    document.querySelector('.more-sheet a').click()
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('DocumentList')
    expect(wrapper.emitted('update:open')[0]).toEqual([false])
  })
})
