import { computed, ref } from 'vue';

const DAY = 24 * 60 * 60 * 1000;

// T57 (M18): the due-date filter; 'overdue' means past and not completed
function matchesDue(task, due, now) {
    if (due === 'all') return true;
    if (due === 'none') return !task.deadline;
    if (!task.deadline) return false;
    const deadline = new Date(task.deadline).getTime();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const today = startOfToday.getTime();
    if (due === 'overdue') return deadline < now.getTime() && task.status !== 'COMPLETED';
    if (due === 'today') return deadline >= today && deadline < today + DAY;
    // today and the six days after it
    if (due === 'week') return deadline >= today && deadline < today + 7 * DAY;
    return true;
}

const tagsOf = (task) => (task.task_tags ?? []).map((entry) => entry.tags?.name).filter(Boolean);

/** #147 FE8: every tag name of the tasks, sorted, once each (the toolbar's Tags). */
export const tagNames = (tasks) => [...new Set((tasks ?? []).flatMap(tagsOf))].sort((a, b) => a.localeCompare(b));

// #147 FE8: "Meine Aufgaben": assigned to me, a member, or created by me
const isMine = (task, userId) => {
    // without a known user nothing is mine (null isn't "null", FE8 review)
    if (userId == null) return false;
    const me = String(userId);
    return String(task.assigned_to) === me || String(task.created_by) === me
        || (task.task_members ?? []).some((member) => String(member.user_id) === me);
};

// a deadline as a number; without one the task sorts last
const deadlineOf = (task) => (task.deadline ? new Date(task.deadline).getTime() : Infinity);

/**
 * The board's and the list's filters: search, status, priority, due date, own
 * tasks and tag, then the sort order.
 */
export function useTaskFilters(tasks, searchQuery, filterStatus, sortBy, options = {}) {
    const filterPriority = options.filterPriority ?? ref('all');
    const filterDue = options.filterDue ?? ref('all');
    const filterMine = options.filterMine ?? ref(false);
    const filterTag = options.filterTag ?? ref('all');
    const userId = options.userId ?? ref(null);

    const searchedTasks = computed(() => {
        if (!searchQuery.value) return tasks.value;

        const query = searchQuery.value.toLowerCase();
        return tasks.value.filter(t =>
            t.title?.toLowerCase().includes(query) ||
            t.description?.toLowerCase().includes(query)
        );
    });

    const filteredTasks = computed(() => {
        const now = new Date();
        return searchedTasks.value.filter(t =>
            (filterStatus.value === 'all' || t.status === filterStatus.value) &&
            (filterPriority.value === 'all' || Number(t.priority_id) === Number(filterPriority.value)) &&
            matchesDue(t, filterDue.value, now) &&
            (!filterMine.value || isMine(t, userId.value)) &&
            (filterTag.value === 'all' || tagsOf(t).includes(filterTag.value))
        );
    });

    const sortedTasks = computed(() => {
        const sortFunctions = {
            // #147 FE8: tasks without a deadline last (Infinity - Infinity is NaN)
            date: (a, b) => (deadlineOf(a) === deadlineOf(b) ? 0 : deadlineOf(a) - deadlineOf(b)),
            title: (a, b) => a.title.localeCompare(b.title),
            priority: (a, b) => (b.priority_id || 0) - (a.priority_id || 0),
            progress: (a, b) => (b.progress || 0) - (a.progress || 0)
        };

        const sortFunction = sortFunctions[sortBy.value] || (() => 0);
        return [...filteredTasks.value].sort(sortFunction);
    });

    return {
        filteredAndSorted: sortedTasks,
        searchedTasks,
        filteredTasks,
        sortedTasks
    };
}
