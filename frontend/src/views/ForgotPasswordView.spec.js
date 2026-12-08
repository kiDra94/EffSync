import { mount, flushPromises } from '@vue/test-utils'
import { API_URL } from '@/config/urls'

vi.mock('vue-router', () => ({ useRouter: () => ({ push: vi.fn() }), useRoute: () => ({ query: {} }) }))
const requestPasswordReset = vi.hoisted(() => vi.fn())
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => ({ requestPasswordReset }) }))

import ForgotPasswordView from './ForgotPasswordView.vue'

// FA-07; #147 FE6
describe('ForgotPasswordView', () => {
  beforeEach(() => vi.clearAllMocks())
  const mountIt = () => mount(ForgotPasswordView, { global: { stubs: { RouterLink: true } } })

  it('sends the link and says so without telling whether the address exists', async () => {
    requestPasswordReset.mockResolvedValue({})
    const wrapper = mountIt()
    await wrapper.find('input[type="email"]').setValue('mia@schule.at')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(requestPasswordReset).toHaveBeenCalledWith('mia@schule.at')
    expect(wrapper.find('[role="status"]').text()).toContain('Falls es ein Konto mit dieser E-Mail-Adresse gibt')
  })

  it('offers the reset through Google, without a Google logo (I3)', async () => {
    const original = window.location
    delete window.location
    window.location = { href: '' }
    const wrapper = mountIt()
    const google = wrapper.find('[data-test="google"]')
    expect(google.find('svg path[fill]').exists()).toBe(false)
    await google.trigger('click')
    expect(window.location.href).toBe(`${API_URL}/auth/google/reset-password`)
    window.location = original
  })
})
