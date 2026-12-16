import { defineStore } from 'pinia';
import { ref } from 'vue';
import { classesApi, departmentsApi, roomsApi, schedulesApi, subjectsApi } from '@/api/schoolOrganization';

/**
 * The message the backend sent (e.g. 409 "wird noch verwendet") as { text },
 * else the fallback as a message key { key } (#147 FE14: messageText shows both).
 */
const errorMessage = (error, fallbackKey) => {
    const message = error?.response?.data?.message;
    const text = Array.isArray(message) ? message.join(', ') : message;
    return text ? { text } : { key: fallbackKey };
};

/**
 * A store for one school area on the real API (GOALS.md M36, decision D1):
 * the list, and create, update and delete that keep it current. Nothing is
 * stored in the browser.
 */
const defineCatalogStore = (name, api, idKey) =>
    defineStore(name, () => {
        const items = ref([]);
        const loading = ref(false);
        const error = ref(null);

        async function run(work, fallback) {
            error.value = null;
            try {
                return await work();
            } catch (err) {
                error.value = errorMessage(err, fallback);
                throw err;
            }
        }

        async function load() {
            loading.value = true;
            try {
                items.value = await run(() => api.list(), 'school.error.load');
            } finally {
                loading.value = false;
            }
        }

        // a failed reload after a successful write keeps its error but doesn't
        // fail the write, so nobody saves it twice (FE14 review)
        async function add(data) {
            await run(() => api.create(data), 'school.error.save');
            await load().catch(() => {});
        }

        async function edit(id, data) {
            await run(() => api.update(id, data), 'school.error.save');
            await load().catch(() => {});
        }

        async function remove(id) {
            await run(() => api.remove(id), 'school.error.delete');
            items.value = items.value.filter((item) => item[idKey] !== id);
        }

        return { items, loading, error, load, add, edit, remove, run };
    });

/** The departments, as defineCatalogStore keeps them. */
export const useDepartmentStore = defineCatalogStore('departments', departmentsApi, 'department_id');
/** The subjects, as defineCatalogStore keeps them. */
export const useSubjectStore = defineCatalogStore('subjects', subjectsApi, 'subject_id');
/** The rooms, as defineCatalogStore keeps them. */
export const useRoomStore = defineCatalogStore('rooms', roomsApi, 'room_id');
/** The timetables, as defineCatalogStore keeps them. */
export const useScheduleStore = defineCatalogStore('schedules', schedulesApi, 'schedule_id');

const useClassCatalog = defineCatalogStore('classCatalog', classesApi, 'class_id');

/**
 * Classes, with the open class's members (decision D2): the detail, the
 * people who can be assigned, and replacing its students or teachers.
 */
export const useClassStore = defineStore('classes', () => {
    const catalog = useClassCatalog();
    const current = ref(null);
    const assignable = ref({ students: [], teachers: [] });

    async function open(id) {
        current.value = await catalog.run(() => classesApi.get(id), 'school.error.classNotFound');
    }

    async function loadAssignable() {
        assignable.value = await catalog.run(() => classesApi.assignable(), 'school.error.load');
    }

    async function setStudents(id, studentIds) {
        current.value = await catalog.run(
            () => classesApi.replaceStudents(id, studentIds),
            'school.error.students',
        );
    }

    async function setTeachers(id, teacherIds) {
        current.value = await catalog.run(
            () => classesApi.replaceTeachers(id, teacherIds),
            'school.error.teachers',
        );
    }

    return { catalog, current, assignable, open, loadAssignable, setStudents, setTeachers };
});
