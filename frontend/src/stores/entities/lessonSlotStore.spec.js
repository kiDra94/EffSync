import { setActivePinia, createPinia } from 'pinia'

const api = vi.hoisted(() => ({
  fetchMyLessonSlots: vi.fn(),
  createLessonSlot: vi.fn(),
  updateLessonSlot: vi.fn(),
  deleteLessonSlot: vi.fn(),
}))
vi.mock('@/api/lessonSlots', () => api)

import { useLessonSlotStore } from './lessonSlotStore'

// #147 FE7 (decision K2): the user's own lessons, GET /lesson-slots/mine
describe('lessonSlotStore', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('reads the own lessons from their route', async () => {
    api.fetchMyLessonSlots.mockResolvedValue([{ slot_id: 1 }])
    await expect(useLessonSlotStore().fetchMine()).resolves.toEqual([{ slot_id: 1 }])
  })

  // #156 LE2: the lesson editor writes through the store
  it('adds, changes and deletes a lesson', async () => {
    const store = useLessonSlotStore()
    api.createLessonSlot.mockResolvedValue({ slot_id: 4 })
    api.updateLessonSlot.mockResolvedValue({ slot_id: 4 })
    api.deleteLessonSlot.mockResolvedValue(true)

    await expect(store.add({ schedule_id: 1 })).resolves.toEqual({ slot_id: 4 })
    await store.edit(4, { room_id: 2 })
    await store.remove(4)

    expect(api.createLessonSlot).toHaveBeenCalledWith({ schedule_id: 1 })
    expect(api.updateLessonSlot).toHaveBeenCalledWith(4, { room_id: 2 })
    expect(api.deleteLessonSlot).toHaveBeenCalledWith(4)
  })

  it('passes a refused write on', async () => {
    api.createLessonSlot.mockRejectedValue(new Error('409'))
    await expect(useLessonSlotStore().add({})).rejects.toThrow('409')
  })
})
