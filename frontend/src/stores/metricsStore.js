import { defineStore } from 'pinia';
import { fetchMetrics } from '@/api/metrics';
import { fetchDocuments, fetchMyGrades } from '@/api/documents';
import { classesApi, departmentsApi } from '@/api/schoolOrganization';

/** A list from an answer that may wrap it in `data` (or `data.data`). */
const listOf = (input) => {
    if (Array.isArray(input)) return input;
    if (Array.isArray(input?.data)) return input.data;
    if (Array.isArray(input?.data?.data)) return input.data.data;
    return [];
};

/**
 * The dashboard's data (FA-30 to FA-35, M24): the metrics and the counts of
 * the tiles. The dashboard and its charts read them through this store, not
 * through the api/ layer (M25, decision Q19).
 */
export const useMetricsStore = defineStore('metrics', () => {
    // #147 FE7: identical calls that overlap (the KPI strip and the status
    // panel both want task-progress) share one request
    const inFlight = new Map();

    /** One metric, e.g. 'trends' with `{ period: 'week' }`. */
    function getMetric(type, params) {
        const key = `${type}:${JSON.stringify(params ?? null)}`;
        if (!inFlight.has(key)) {
            const request = params === undefined ? fetchMetrics(type) : fetchMetrics(type, params);
            inFlight.set(key, request.finally(() => inFlight.delete(key)));
        }
        return inFlight.get(key);
    }

    /**
     * The tile counts (T83; #147 FE7, decision K1), in parallel and only what
     * the role's tiles show: for teachers the school's classes (as /classes
     * lists them), the own documents and the submissions to grade; for admins
     * the departments instead of the classes; for students their grades. A failed request counts 0, the open tasks null (the
     * dashboard then counts its loaded tasks).
     */
    async function loadDashboardCounts({ userId, role }) {
        const student = role === 'student';
        const admin = role === 'admin' || role === 'superuser';
        const settle = (load) => (load ? Promise.allSettled([load()]).then(([r]) => r) : null);
        const [progress, schoolList, documents, grades] = await Promise.all([
            settle(() => getMetric('task-progress')),
            student ? null : settle(() => (admin ? departmentsApi.list() : classesApi.list())),
            student ? null : settle(fetchDocuments),
            student ? settle(fetchMyGrades) : null,
        ]);
        const list = (result) => (result?.status === 'fulfilled' ? listOf(result.value) : []);
        const value = progress.status === 'fulfilled' ? progress.value : null;
        const counts = {
            openTasks: value
                ? Number(value.openTasks ?? Math.max(0, Number(value.totalTasks ?? 0) - Number(value.completedTasks ?? 0)))
                : null,
        };
        if (student) {
            counts.grades = list(grades).length;
            return counts;
        }
        counts[admin ? 'departments' : 'classes'] = list(schoolList).length;
        const docs = list(documents);
        counts.ownDocuments = docs.filter((doc) => Number(doc?.added_by) === Number(userId)).length;
        // as on /documents: may grade it, no grade and no feedback yet
        if (!admin) counts.toGrade = docs.filter((doc) => doc?.permissions?.can_grade && !doc.grade && !doc.feedback).length;
        return counts;
    }

    return { getMetric, loadDashboardCounts };
});
