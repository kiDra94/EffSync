import { PRIORITIES } from './priorities';

/**
 * The five task statuses in board order, with their labels (decision I1) and
 * the token tone the chips use (FE3). The one place for these labels.
 */
export const STATUSES = [
    { id: 'TODO', label: 'Offen', tone: 'todo' },
    { id: 'IN_PROGRESS', label: 'In Arbeit', tone: 'progress' },
    { id: 'IN_REVIEW', label: 'In Prüfung', tone: 'review' },
    { id: 'ON_HOLD', label: 'Pausiert', tone: 'hold' },
    { id: 'COMPLETED', label: 'Erledigt', tone: 'done' },
];

// every task has a status (task_status is NOT NULL); an unknown one shows as Offen
export const statusOf = (id) => STATUSES.find((status) => status.id === id) ?? STATUSES[0];

/** The priority traffic light (T20) for the four priorities (T58). */
export const PRIORITY_TONES = { 1: 'low', 2: 'mid', 3: 'high', 4: 'urgent' };

/** The priority with its tone, or null for a missing or unknown one (no made-up "Mittel"). */
export const priorityOf = (id) => {
    const priority = PRIORITIES.find((p) => p.id === Number(id));
    return priority ? { ...priority, tone: PRIORITY_TONES[priority.id] } : null;
};
