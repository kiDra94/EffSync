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

/**
 * Who may see a task's structure (subtasks and rule), as the card showed it
 * before FE8: teachers, the creator, the assignee and the members.
 */
function canViewStructure(task, userId, role) {
    if (['teacher', 'admin', 'superuser'].includes(role)) return true;
    return isMine(task, userId);
}

/**
 * #147 FE9 review: what a user may do with a task, the same on the board's
 * menu, in the list and in the detail panel: edit (who may see its structure,
 * not while locked), delete (the creator or an admin), save as a template
 * (teachers and the creator).
 */
export function taskRights(task, userId, role) {
    const creator = userId != null && String(task.created_by) === String(userId);
    return {
        edit: canViewStructure(task, userId, role) && !isLocked(task),
        delete: creator || ['admin', 'superuser'].includes(role),
        template: creator || ['teacher', 'admin', 'superuser'].includes(role),
    };
}

/** Locked by the server (overdue, manual) or a graded submission (TaskLockNotice). */
export const isLocked = (task) => Boolean(task.is_locked || task.is_student_submission_locked);
