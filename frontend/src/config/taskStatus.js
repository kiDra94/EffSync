import { PRIORITIES } from './priorities';

/**
 * The five task statuses in board order, with their message keys (decision I1,
 * FE4) and the token tone the chips use (FE3). The one place for these labels.
 */
export const STATUSES = [
    { id: 'TODO', labelKey: 'status.todo', tone: 'todo' },
    { id: 'IN_PROGRESS', labelKey: 'status.progress', tone: 'progress' },
    { id: 'IN_REVIEW', labelKey: 'status.review', tone: 'review' },
    { id: 'ON_HOLD', labelKey: 'status.hold', tone: 'hold' },
    { id: 'COMPLETED', labelKey: 'status.done', tone: 'done' },
];

// every task has a status (task_status is NOT NULL); an unknown one shows as Offen
export const statusOf = (id) => STATUSES.find((status) => status.id === id) ?? STATUSES[0];

/** The priority traffic light (T20) for the four priorities (T58). */
export const PRIORITY_TONES = { 1: 'low', 2: 'mid', 3: 'high', 4: 'urgent' };


/** The priority with its tone and message key, or null for a missing or unknown one. */
export const priorityOf = (id) => {
    const priority = PRIORITIES.find((p) => p.id === Number(id));
    return priority ? { id: priority.id, tone: PRIORITY_TONES[priority.id], labelKey: priority.labelKey } : null;
};
