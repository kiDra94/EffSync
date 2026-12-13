/**
 * #147 FE8: what a task card shows about a task.
 */

/**
 * Decision K4: there is no private flag; a task is private when I created it,
 * nobody else is assigned and it has no other members (a personal to-do).
 */
export function isPrivate(task, userId) {
    // without a known user nothing is private (null isn't "null", FE8 review)
    if (userId == null) return false;
    const me = String(userId);
    if (String(task.created_by) !== me) return false;
    if (task.assigned_to != null && String(task.assigned_to) !== me) return false;
    return (task.task_members ?? []).every((member) => String(member.user_id) === me);
}

/** The done and all subtasks of a task among the tasks; null without subtasks. */
export function subtaskSummary(task, tasks) {
    const subtasks = (tasks ?? []).filter((t) => t.parent_task_id === task.task_id);
    if (subtasks.length === 0) return null;
    return { done: subtasks.filter((t) => t.status === 'COMPLETED').length, total: subtasks.length };
}

/**
 * A task of mine: I created it, it is assigned to me or I am a member
 * (#147 FE16: the calendar's "only my tasks", decision K15).
 */
export function isMine(task, userId) {
    if (userId == null) return false;
    const me = String(userId);
    return String(task.created_by) === me || String(task.assigned_to) === me
        || (task.task_members ?? []).some((member) => String(member.user_id) === me);
}

const PRIVILEGED = ['admin', 'superuser'];
const WRITE_FLAG = 2;

/** The task and the tasks above it that the list holds, the task first. */
function chainOf(task, tasks) {
    const chain = [task];
    const seen = new Set([String(task.task_id)]);
    let current = task;
    while (current.parent_task_id != null) {
        const parent = (tasks ?? []).find((t) => String(t.task_id) === String(current.parent_task_id));
        if (!parent || seen.has(String(parent.task_id))) break;
        seen.add(String(parent.task_id));
        chain.push(parent);
        current = parent;
    }
    return chain;
}

/**
 * #147 FE9 review: what a user may do with a task, the same on the board's
 * menu, in the list, the detail panel and the calendar. #174 SR5 (decision
 * S1), the server's rule over the task and the tasks above it (`tasks`):
 * - plan (deadline, assignee, parent): the creator, a creator above, Admin
 *   and Superuser;
 * - edit (the form, priority, rule): they and members with W;
 * - status (and progress): they, the assignee and every member;
 * nothing while the task is locked. Delete: the creator or an admin; save
 * as a template: teachers and the creator.
 */
export function taskRights(task, userId, role, tasks = []) {
    const me = userId == null ? null : String(userId);
    const chain = chainOf(task, tasks);
    const ownRows = chain.flatMap((t) => (t.task_members ?? []).filter((m) => String(m.user_id) === me));
    const owner = PRIVILEGED.includes(role) || (me !== null && chain.some((t) => String(t.created_by) === me));
    const writer = owner || ownRows.some((m) => (Number(m.flags) & WRITE_FLAG) !== 0);
    const takesPart = writer || ownRows.length > 0 || (me !== null && chain.some((t) => String(t.assigned_to) === me));
    const open = !isLocked(task);
    const creator = me !== null && String(task.created_by) === me;
    return {
        edit: writer && open,
        status: takesPart && open,
        plan: owner && open,
        delete: creator || PRIVILEGED.includes(role),
        template: creator || ['teacher', ...PRIVILEGED].includes(role),
    };
}

/** Locked by the server (overdue, manual) or a graded submission (TaskLockNotice). */
export const isLocked = (task) => Boolean(task.is_locked || task.is_student_submission_locked);
