import { mount, flushPromises } from '@vue/test-utils'
import QuickNote from './QuickNote.vue'
import { useNoteStore } from '@/stores/entities/noteStore'

// #147 FE7 (frame 1-2): a thought straight into the notes
describe('QuickNote', () => {
  it('saves the text as a note and says so', async () => {
    const addNote = vi.spyOn(useNoteStore(), 'addNote').mockResolvedValue({})
    const wrapper = mount(QuickNote)
    await wrapper.find('input').setValue('  Mathe-Hausübung abgeben  ')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(addNote).toHaveBeenCalledWith({ title: 'Schnelle Notiz', description: 'Mathe-Hausübung abgeben' })
    expect(wrapper.find('input').element.value).toBe('')
    expect(wrapper.find('[role="status"]').text()).toBe('In den Notizen gespeichert.')
  })

  it('sends nothing without text and keeps the text when saving fails', async () => {
    const addNote = vi.spyOn(useNoteStore(), 'addNote').mockRejectedValue(new Error('offline'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const wrapper = mount(QuickNote)
    await wrapper.find('form').trigger('submit')
    expect(addNote).not.toHaveBeenCalled()
    await wrapper.find('input').setValue('Idee')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.find('input').element.value).toBe('Idee')
    expect(wrapper.find('[role="alert"]').text()).toBe('Die Notiz konnte nicht gespeichert werden.')
  })
})
