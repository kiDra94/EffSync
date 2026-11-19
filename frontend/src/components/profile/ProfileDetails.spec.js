import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const auth = vi.hoisted(() => ({ updateOwnProfile: vi.fn() }))
vi.mock('@/stores/authStore', () => ({ useAuthStore: () => auth }))

import ProfileDetails from './ProfileDetails.vue'

const USER = { user_id: 5, firstname: 'Felix', lastname: 'Fuchs', username: 'ffuchs', email: 'f@htl.at', role: 'Student' }
const mountDetails = (editable = true) => mount(ProfileDetails, { props: { user: USER, editable }, attachTo: document.body })
const field = (wrapper, label) => wrapper.findAll('.ui-field').find((f) => f.find('label').text() === label)
const button = (wrapper, text) => wrapper.findAll('button').find((b) => b.text() === text)

// #147 FE16 (decisions K13, K17): first and last name are the user's to
// change; e-mail, username and role stay with the administration
describe('ProfileDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    auth.updateOwnProfile.mockResolvedValue({})
    document.body.innerHTML = ''
  })

  it('shows the data with the note that the administration changes username and role', () => {
    const wrapper = mountDetails()
    expect(wrapper.text()).toContain('Felix')
    expect(wrapper.text()).toContain('ffuchs')
    expect(wrapper.text()).toContain('f@htl.at')
    expect(wrapper.text()).toContain('Schüler')
    expect(wrapper.text()).toContain('E-Mail und Rolle ändert die Administration')
    expect(wrapper.find('input').exists()).toBe(false)
  })

  it('saves the changed names, never the e-mail', async () => {
    const wrapper = mountDetails()
    await button(wrapper, 'Bearbeiten').trigger('click')
    await field(wrapper, 'Vorname').find('input').setValue('Felix-Maria')
    expect(field(wrapper, 'E-Mail')).toBeUndefined()
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(auth.updateOwnProfile).toHaveBeenCalledWith({ firstname: 'Felix-Maria' })
    expect(wrapper.find('form').exists()).toBe(false)
    expect(wrapper.find('[role="status"]').text()).toBe('Profil gespeichert.')
  })

  it('checks the fields before sending', async () => {
    const wrapper = mountDetails()
    await button(wrapper, 'Bearbeiten').trigger('click')
    await field(wrapper, 'Vorname').find('input').setValue('Fe')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(auth.updateOwnProfile).not.toHaveBeenCalled()
    expect(field(wrapper, 'Vorname').find('.ui-field__error').text()).toContain('mindestens 3 Zeichen')
  })

  it("keeps the form with the server's reason, and cancels back to the data", async () => {
    auth.updateOwnProfile.mockRejectedValue({ response: { status: 400, data: { message: ['Der Nachname muss mindestens 3 Zeichen lang sein.'] } } })
    const wrapper = mountDetails()
    await button(wrapper, 'Bearbeiten').trigger('click')
    await field(wrapper, 'Nachname').find('input').setValue('Fuchs-Neu')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('form [role="alert"]').text()).toContain('mindestens 3 Zeichen')
    await button(wrapper, 'Abbrechen').trigger('click')
    expect(wrapper.find('form').exists()).toBe(false)
    expect(wrapper.text()).toContain('Fuchs')
  })

  it('offers no editing on a profile that is not the own', () => {
    const wrapper = mountDetails(false)
    expect(button(wrapper, 'Bearbeiten')).toBeUndefined()
  })
})
