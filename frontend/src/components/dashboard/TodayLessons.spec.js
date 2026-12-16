import { mount, flushPromises } from '@vue/test-utils'
import TodayLessons from './TodayLessons.vue'
import { makeRouter } from './dashboardTestUtils'
import { useLessonSlotStore } from '@/stores/entities/lessonSlotStore'
import { useAuthStore } from '@/stores/authStore'

// #147 FE7 (frame 1-2, decision K2): the user's lessons today, the running one highlighted
describe('TodayLessons', () => {
  const now = new Date(2026, 10, 17, 9, 10) // a Tuesday
  const slot = (id, start, end, extra) => ({
    slot_id: id, day_of_week: 2, start_time: `1970-01-01T${start}:00.000Z`, end_time: `1970-01-01T${end}:00.000Z`, ...extra,
  })
  const mountWith = async (slots) => {
    vi.spyOn(useLessonSlotStore(), 'fetchMine').mockResolvedValue(slots)
    const wrapper = mount(TodayLessons, { props: { now }, global: { plugins: [await makeRouter()] } })
    await flushPromises()
    return wrapper
  }

  it('lists today\'s lessons with time, subject, class and room, and marks the current one', async () => {
    const wrapper = await mountWith([
      slot(1, '08:00', '08:50', { subject_name: 'NVS', class_name: '4AHIF', room_name: 'Raum 2.14' }),
      slot(2, '08:55', '09:45', { subject_name: 'POS', class_name: '4AHIF', room_name: 'EDV 3' }),
    ])
    const rows = wrapper.findAll('.lesson')
    expect(rows).toHaveLength(2)
    expect(rows[0].text()).toContain('08:00')
    expect(rows[0].text()).toContain('NVS')
    expect(rows[0].text()).toContain('4AHIF · Raum 2.14')
    expect(rows[1].classes()).toContain('is-now')
    expect(rows[1].attributes('aria-current')).toBe('time')
    expect(rows[1].text()).toContain('Jetzt')
    expect(wrapper.find('a').attributes('href')).toBe('/schedules')
  })

  // #153 FG1 (G4): the teacher after the room; a teacher's own lessons without their name
  it('names the teacher beside the room, but not the signed-in teacher', async () => {
    const lesson = slot(1, '08:00', '08:50', { class_name: '4AHIF', room_name: 'EDV 3', teacher_id: 2, teacher_name: 'Anna Lehrerin' })
    expect((await mountWith([lesson])).find('.lesson').text()).toContain('4AHIF · EDV 3 · Anna Lehrerin')

    // the setup mocks the auth store; here the signed-in user is the teacher
    vi.mocked(useAuthStore).mockReturnValueOnce({ userId: 2 })
    const own = (await mountWith([lesson])).find('.lesson').text()
    expect(own).toContain('4AHIF · EDV 3')
    expect(own).not.toContain('Anna Lehrerin')
  })

  it('names a lesson without a subject and says when there are none today', async () => {
    expect((await mountWith([slot(3, '10:00', '10:50', {})])).find('.lesson').text()).toContain('Unterricht')
    expect((await mountWith([])).text()).toContain('Heute keine Stunden.')
  })

  it('says so when the lessons fail to load', async () => {
    vi.spyOn(useLessonSlotStore(), 'fetchMine').mockRejectedValue(new Error('offline'))
    const wrapper = mount(TodayLessons, { props: { now }, global: { plugins: [await makeRouter()] } })
    await flushPromises()
    expect(wrapper.text()).toContain('Der Stundenplan konnte nicht geladen werden.')
  })
})
