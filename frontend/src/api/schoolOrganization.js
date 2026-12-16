import { apiClient } from '@/api/httpClient';

/**
 * School organization on the real API (GOALS.md M36, T26, decision D1):
 * the same CRUD calls for classes, departments, subjects, rooms and schedules.
 */
const crudApi = (endpoint) => ({
    list: async () => (await apiClient.get(endpoint)).data,
    get: async (id) => (await apiClient.get(`${endpoint}/${id}`)).data,
    create: async (data) => (await apiClient.post(endpoint, data)).data,
    update: async (id, data) => (await apiClient.patch(`${endpoint}/${id}`, data)).data,
    remove: async (id) => (await apiClient.delete(`${endpoint}/${id}`)).data,
});

/** The departments: list, get, create, update, remove. */
export const departmentsApi = crudApi('/departments');
/** The subjects: list, get, create, update, remove. */
export const subjectsApi = crudApi('/subjects');
/** The rooms: list, get, create, update, remove. */
export const roomsApi = crudApi('/rooms');
/** The timetables: list, get, create, update, remove. */
export const schedulesApi = crudApi('/schedules');

/**
 * The classes, and their students and teachers, each replaced as a whole
 * (decision D2).
 */
export const classesApi = {
    ...crudApi('/classes'),
    assignable: async () => (await apiClient.get('/classes/assignable')).data,
    replaceStudents: async (id, studentIds) =>
        (await apiClient.put(`/classes/${id}/students`, { student_ids: studentIds })).data,
    replaceTeachers: async (id, teacherIds) =>
        (await apiClient.put(`/classes/${id}/teachers`, { teacher_ids: teacherIds })).data,
};
