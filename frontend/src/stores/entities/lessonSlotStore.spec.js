import { setActivePinia, createPinia } from 'pinia'

const api = vi.hoisted(() => ({ fetchAllLessonSlots: vi.fn(), fetchMyLessonSlots: vi.fn() }))
vi.mock('@/api/lessonSlots', () => api)

import { useLessonSlotStore } from './lessonSlotStore'

// #147 FE7 (decision K2): the user's own lessons, GET /lesson-slots/mine
describe('lessonSlotStore', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('reads the own lessons from their route', async () => {
    api.fetchMyLessonSlots.mockResolvedValue([{ slot_id: 1 }])
    await expect(useLessonSlotStore().fetchMine()).resolves.toEqual([{ slot_id: 1 }])
  })
})
