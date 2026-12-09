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
})
