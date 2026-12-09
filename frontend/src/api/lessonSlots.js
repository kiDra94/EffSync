import { apiClient } from '@/api/httpClient';

const ENDPOINT = '/lesson-slots';

/** @public lesson-slot CRUD for the schedules area, GOALS.md M36 (the calendar reads /mine since #147 FE11) */
export const fetchAllLessonSlots = async () => {
    try {
        const response = await apiClient.get(ENDPOINT);
        return response.data?.data ?? response.data ?? [];
    } catch (error) {
        console.error('❌ [fetchAllLessonSlots] Fehler:', error.message);
        return [];
    }
};

/** #147 FE7 (decision K2): the signed-in user's own lessons, with names. */
export const fetchMyLessonSlots = async () => {
    const response = await apiClient.get(`${ENDPOINT}/mine`);
    return response.data?.data ?? response.data ?? [];
};

/** @public lesson-slot CRUD for the schedules area, GOALS.md M36 */
export const fetchLessonSlotById = async (id) => {
    try {
        const response = await apiClient.get(`${ENDPOINT}/${id}`);
        return response.data?.data ?? response.data;
    } catch (error) {
        console.error(`❌ [fetchLessonSlotById] Fehler beim Laden von ID ${id}:`, error.message);
        throw error;
    }
};

/** Lesson-slot CRUD for the schedules area (GOALS.md M36), used by the lesson editor (#156 LE2). */
export const createLessonSlot = async (slotData) => {
    try {
        const response = await apiClient.post(ENDPOINT, slotData);
        return response.data?.data ?? response.data;
    } catch (error) {
        console.error('❌ [createLessonSlot] Fehler:', error.message);
        throw error;
    }
};

/** Lesson-slot CRUD for the schedules area (GOALS.md M36), used by the lesson editor (#156 LE2). */
export const updateLessonSlot = async (id, slotData) => {
    try {
        const response = await apiClient.patch(`${ENDPOINT}/${id}`, slotData);
        return response.data?.data ?? response.data;
    } catch (error) {
        console.error(`❌ [updateLessonSlot] Fehler bei ID ${id}:`, error.message);
        throw error;
    }
};

/** Lesson-slot CRUD for the schedules area (GOALS.md M36), used by the lesson editor (#156 LE2). */
export const deleteLessonSlot = async (id) => {
    try {
        await apiClient.delete(`${ENDPOINT}/${id}`);
        return true;
    } catch (error) {
        console.error(`❌ [deleteLessonSlot] Fehler bei ID ${id}:`, error.message);
        throw error;
    }
};
