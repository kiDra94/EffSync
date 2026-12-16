import { defineStore } from 'pinia';
import { createLessonSlot, deleteLessonSlot, fetchMyLessonSlots, updateLessonSlot } from '@/api/lessonSlots';

/**
 * The lesson slots (M25, decision Q19): the user's own for the dashboard
 * (#147 FE7, decision K2) and the calendar (FE11, decision K7). #156 LE2: the
 * timetable's lesson editor writes them; a refused write is thrown on, so the
 * dialog shows the server's message.
 */
export const useLessonSlotStore = defineStore('lessonSlot', () => ({
    fetchMine: () => fetchMyLessonSlots(),
    add: (data) => createLessonSlot(data),
    edit: (id, data) => updateLessonSlot(id, data),
    remove: (id) => deleteLessonSlot(id),
}));
