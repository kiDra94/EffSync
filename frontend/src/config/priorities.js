import { i18n } from '@/i18n';

/**
 * The four task priorities (T58, decision Q15, M18), the same as the
 * backend's `priorities` table. The one list the components use; the label
 * follows the UI language (#147 FE4), from the keys in src/locales.
 */
const priority = (id, labelKey) => ({
    id,
    labelKey,
    get label() {
        return i18n.global.t(labelKey);
    },
});

export const PRIORITIES = [
    priority(1, 'priority.low'),
    priority(2, 'priority.mid'),
    priority(3, 'priority.high'),
    priority(4, 'priority.urgent'),
];

export const priorityLabel = (id) =>
    PRIORITIES.find((p) => p.id === Number(id))?.label ?? '';
