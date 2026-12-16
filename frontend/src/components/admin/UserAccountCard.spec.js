import { mount } from '@vue/test-utils'
import UserAccountCard from './UserAccountCard.vue'

const push = vi.hoisted(() => vi.fn())
vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }))

// #153 (decision D1): from the account, the admin opens the person's
// read-only profile with their roles (K14, FG3)
describe('UserAccountCard', () => {
  const user = { user_id: 5, firstname: 'Laura', lastname: 'Gruber', username: 'lgruber', email: 'laura@htl.at' }
  const mountCard = () => mount(UserAccountCard, { props: { user, canDelete: true } })

  beforeEach(() => push.mockClear())

  it('offers the profile next to editing and deleting the account', () => {
    const labels = mountCard().findAll('.account-buttons button').map((b) => b.text())
    expect(labels).toEqual(['Profil ansehen', 'Konto bearbeiten', 'Konto löschen'])
  })

  it("opens the person's profile", async () => {
    await mountCard().find('.btn-view-profile').trigger('click')
    expect(push).toHaveBeenCalledWith({ name: 'UserProfile', params: { id: 5 } })
  })

  // #179 (finding 2, D6): the admin resets a lost 2FA here, after a question
  describe('2FA', () => {
    const withTwoFactor = { ...user, two_factor_enabled: true }

    it('says whether 2FA is on', () => {
      const fact = (u) => mount(UserAccountCard, { props: { user: u } }).find('.account-facts').text()
      expect(fact(withTwoFactor)).toContain('Zwei-Faktor-AnmeldungAn')
      expect(fact({ ...user, two_factor_enabled: false })).toContain('Zwei-Faktor-AnmeldungAus')
    })

    it('offers the reset only when it may', () => {
      const button = (props) => mount(UserAccountCard, { props: { user: withTwoFactor, ...props } }).find('.btn-reset-two-factor').exists()
      expect(button({ canResetTwoFactor: true })).toBe(true)
      expect(button({ canResetTwoFactor: false })).toBe(false)
      // nothing to reset while 2FA is off
      expect(button({ canResetTwoFactor: true, user: { ...user, two_factor_enabled: false } })).toBe(false)
    })

    it('resets only after the question, and a cancel resets nothing', async () => {
      const wrapper = mount(UserAccountCard, { props: { user: withTwoFactor, canResetTwoFactor: true } })
      await wrapper.find('.btn-reset-two-factor').trigger('click')
      expect(wrapper.emitted('reset-two-factor')).toBeUndefined()
      expect(wrapper.find('.two-factor-confirm').text()).toContain('Laura Gruber')

      await wrapper.find('.btn-cancel-two-factor').trigger('click')
      expect(wrapper.find('.two-factor-confirm').exists()).toBe(false)

      await wrapper.find('.btn-reset-two-factor').trigger('click')
      await wrapper.find('.btn-confirm-two-factor').trigger('click')
      expect(wrapper.emitted('reset-two-factor')).toHaveLength(1)
    })
  })
})
