import { defineStore } from 'pinia';
import { fetchAllLessonSlots, fetchMyLessonSlots } from '@/api/lessonSlots';

/**
 * The lesson slots (M25, decision Q19): all of them for the calendar, the
 * user's own for the dashboard (#147 FE7, decision K2).
 */
export const useLessonSlotStore = defineStore('lessonSlot', () => ({
    fetchAll: () => fetchAllLessonSlots(),
    fetchMine: () => fetchMyLessonSlots(),
}));
