import { mount } from '@vue/test-utils'
import NotFoundView from './NotFoundView.vue'

// #147 FE6: the 404 page in the frame of the account pages
describe('NotFoundView', () => {
  it('says the page does not exist and leads back to the overview', () => {
    const wrapper = mount(NotFoundView, { global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } } })
    expect(wrapper.find('h1').text()).toBe('Seite nicht gefunden')
    expect(wrapper.text()).toContain('Zur Übersicht')
  })
})
