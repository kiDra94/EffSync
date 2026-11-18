// FE3 (usability point P2): the urgency of a deadline as a short chip text.
const DAY = 24 * 60 * 60 * 1000;

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const calendarDays = (from, to) => Math.round((startOfDay(to) - startOfDay(from)) / DAY);
const days = (n) => `${n} ${n === 1 ? 'Tag' : 'Tagen'}`;

/**
 * { text, tone, icon } for a deadline, or null when no chip is needed: no
 * deadline, a finished task, or more than a week ahead. Red today, tomorrow
 * and when overdue; amber for 2 to 7 days.
 */
export function dueLabel(deadline, { now = new Date(), done = false } = {}) {
    if (!deadline || done) return null;
    const due = new Date(deadline);
    const ahead = calendarDays(now, due);
    if (due < now) {
        const late = calendarDays(due, now);
        return { text: late === 0 ? 'seit heute überfällig' : `Überfällig seit ${days(late)}`, tone: 'overdue', icon: 'alert' };
    }
    if (ahead === 0) return { text: 'heute fällig', tone: 'overdue', icon: 'alert' };
    if (ahead === 1) return { text: 'morgen fällig', tone: 'overdue', icon: 'alert' };
    if (ahead <= 7) return { text: `in ${days(ahead)}`, tone: 'soon', icon: 'clock' };
    return null;
}

const WEEKDAYS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const two = (n) => String(n).padStart(2, '0');

/** "Mi, 18.11., 23:59", or "Kein Termin" without a deadline. */
export function formatDue(deadline) {
    if (!deadline) return 'Kein Termin';
    const d = new Date(deadline);
    return `${WEEKDAYS[d.getDay()]}, ${two(d.getDate())}.${two(d.getMonth() + 1)}., ${two(d.getHours())}:${two(d.getMinutes())}`;
}
