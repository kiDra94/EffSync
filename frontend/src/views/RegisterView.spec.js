import { mount, flushPromises } from '@vue/test-utils'

const pushMock = vi.fn()
vi.mock('vue-router', () => ({ useRouter: () => ({ push: pushMock }), useRoute: () => ({ query: {} }) }))
const register = vi.hoisted(() => vi.fn())
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => ({ register }) }))

import RegisterView from './RegisterView.vue'

// FA-01, UC-01; #147 FE6: labels above the fields, the backend's rules as help
describe('RegisterView', () => {
  beforeEach(() => vi.clearAllMocks())

  const fill = async (wrapper, overrides = {}) => {
    const values = { firstname: 'Mia', lastname: 'Berger', username: 'mberger1', email: 'mia@schule.at', password: 'geheim123', confirm: 'geheim123', ...overrides }
    for (const [name, value] of Object.entries(values)) await wrapper.find(`[name="${name}"]`).setValue(value)
  }
  const mountIt = () => mount(RegisterView, { global: { stubs: { RouterLink: true } } })

  it('labels every field and shows the rules of the server as help', () => {
    const wrapper = mountIt()
    expect(wrapper.find('h1').text()).toBe('Konto erstellen')
    expect(wrapper.findAll('label').map((l) => l.text())).toEqual(['Vorname', 'Nachname', 'Benutzername', 'E-Mail', 'Passwort', 'Passwort bestätigen'])
    expect(wrapper.text()).toContain('7 bis 32 Zeichen')
    expect(wrapper.find('[name="username"]').attributes('minlength')).toBe('7')
    // no maxlength: it cut long input off without a word; the form says it
    expect(wrapper.find('[name="password"]').attributes('maxlength')).toBeUndefined()
    expect(wrapper.find('form').attributes('novalidate')).toBeDefined()
  })

  // the form names what is wrong at the field, not only in the browser's bubble
  it('says at the field that the username is too short, and sends nothing', async () => {
    const wrapper = mountIt()
    await fill(wrapper, { username: 'kiDra' })
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(register).not.toHaveBeenCalled()
    expect(wrapper.find('[role="alert"]').text()).toContain('Der Benutzername ist zu kurz: mindestens 7 Zeichen.')
    expect(wrapper.find('[name="username"]').attributes('aria-invalid')).toBe('true')
  })

  it('says a password over 32 characters is too long', async () => {
    const wrapper = mountIt()
    const long = 'p'.repeat(33)
    await fill(wrapper, { password: long, confirm: long })
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(register).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Das Passwort ist zu lang: höchstens 32 Zeichen.')
  })

  // #174 SR10: the account signs in once the mailed link confirms it
  it('creates the account and asks to check the inbox', async () => {
    register.mockResolvedValue({ message: 'Fast geschafft' })
    const wrapper = mountIt()
    await fill(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(register).toHaveBeenCalledWith({ firstname: 'Mia', lastname: 'Berger', username: 'mberger1', email: 'mia@schule.at', password: 'geheim123' })
    expect(pushMock).not.toHaveBeenCalled()
    expect(wrapper.find('h1').text()).toBe('Postfach prüfen')
    expect(wrapper.text()).toContain('mia@schule.at')
    expect(wrapper.find('[data-test="register-sent"]').exists()).toBe(true)
    expect(wrapper.find('form').exists()).toBe(false)
  })

  it('stops at different passwords', async () => {
    const wrapper = mountIt()
    await fill(wrapper, { confirm: 'anders123' })
    await wrapper.find('form').trigger('submit')
    expect(register).not.toHaveBeenCalled()
    expect(wrapper.find('[role="alert"]').text()).toContain('Die Passwörter stimmen nicht überein.')
  })

  // the backend (NestJS) answers 400 with `message`, a list or a text
  it('shows what the server rejected', async () => {
    register.mockRejectedValue({ response: { status: 400, data: { message: ['Der Username muss mindestens 7 Zeichen lang sein.'] } } })
    const wrapper = mountIt()
    await fill(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').text()).toContain('Der Username muss mindestens 7 Zeichen lang sein.')
  })
})
