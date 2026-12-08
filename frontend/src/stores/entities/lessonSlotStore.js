import { defineStore } from 'pinia';
import { fetchMyLessonSlots } from '@/api/lessonSlots';

/**
 * The lesson slots (M25, decision Q19): the user's own for the dashboard
 * (#147 FE7, decision K2) and the calendar (FE11, decision K7).
 */
export const useLessonSlotStore = defineStore('lessonSlot', () => ({
    fetchMine: () => fetchMyLessonSlots(),
}));
