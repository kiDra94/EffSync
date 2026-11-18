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
 * Who may see a task's structure (subtasks and rule), as the card showed it
 * before FE8: teachers, the creator, the assignee and the members.
 */
export function canViewStructure(task, userId, role) {
    if (['teacher', 'admin', 'superuser'].includes(role)) return true;
    if (userId == null) return false;
    const me = String(userId);
    return String(task.created_by) === me || String(task.assigned_to) === me
        || (task.task_members ?? []).some((member) => String(member.user_id) === me);
}

/** Locked by the server (overdue, manual) or a graded submission (TaskLockNotice). */
export const isLocked = (task) => Boolean(task.is_locked || task.is_student_submission_locked);
