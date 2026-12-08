import { mount, flushPromises } from '@vue/test-utils'
import BottomNav from './BottomNav.vue'
import { makeRouter, signInAs } from './shellTestUtils'

// FE5 (decision Q12): the phone bottom bar
describe('BottomNav', () => {
  it('has the four main areas and "Mehr", with the current one marked', async () => {
    signInAs('student')
    const router = makeRouter('/calendar')
    await router.isReady()
    const wrapper = mount(BottomNav, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.findAll('.bottom-nav__item').map((i) => i.text())).toEqual(['Übersicht', 'Aufgaben', 'Kalender', 'Chat', 'Mehr'])
    expect(wrapper.find('[aria-current="page"]').text()).toBe('Kalender')
  })

  it('asks for the "Mehr" sheet', async () => {
    signInAs('student')
    const router = makeRouter()
    await router.isReady()
    const wrapper = mount(BottomNav, { global: { plugins: [router] } })
    await wrapper.find('[data-test="more"]').trigger('click')
    expect(wrapper.emitted('more')).toHaveLength(1)
    expect(wrapper.find('[data-test="more"]').attributes('aria-haspopup')).toBe('dialog')
  })
})
