// FE3 (usability point P2), FE4: the urgency of a deadline as a message key.
import { i18n, intlLocale } from '@/i18n';

const DAY = 24 * 60 * 60 * 1000;

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const calendarDays = (from, to) => Math.round((startOfDay(to) - startOfDay(from)) / DAY);

/**
 * { key, n?, tone, icon } for a deadline (translate with t(key, n)), or null
 * when no chip is needed: no deadline, a finished task, or more than a week
 * ahead. Red today, tomorrow and when overdue; amber for 2 to 7 days.
 */
export function dueLabel(deadline, { now = new Date(), done = false } = {}) {
    if (!deadline || done) return null;
    const due = new Date(deadline);
    const ahead = calendarDays(now, due);
    if (due < now) {
        const late = calendarDays(due, now);
        return late === 0
            ? { key: 'due.overdueToday', tone: 'overdue', icon: 'alert' }
            : { key: 'due.overdueDays', n: late, tone: 'overdue', icon: 'alert' };
    }
    if (ahead === 0) return { key: 'due.today', tone: 'overdue', icon: 'alert' };
    if (ahead === 1) return { key: 'due.tomorrow', tone: 'overdue', icon: 'alert' };
    if (ahead <= 7) return { key: 'due.inDays', n: ahead, tone: 'soon', icon: 'clock' };
    return null;
}

const two = (n) => String(n).padStart(2, '0');

/**
 * German "Mi, 18.11., 23:59" (the approved images), English "Wed 18 Nov, 23:59",
 * with { year: true } "Mi, 18.11.2026, 23:59" (#147 FE9), or the "no deadline" text.
 */
export function formatDue(deadline, language = i18n.global.locale.value, { year = false } = {}) {
    if (!deadline) return i18n.global.t('due.none', {}, { locale: language });
    const d = new Date(deadline);
    const time = `${two(d.getHours())}:${two(d.getMinutes())}`;
    if (language === 'de') {
        const weekday = new Intl.DateTimeFormat('de-AT', { weekday: 'short' }).format(d).replace('.', '');
        return `${weekday}, ${two(d.getDate())}.${two(d.getMonth() + 1)}.${year ? d.getFullYear() : ''}, ${time}`;
    }
    const date = new Intl.DateTimeFormat(intlLocale(language), { weekday: 'short', day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) }).format(d).replace(',', '');
    return `${date}, ${time}`;
}

/** #147 FE9: the deadline box's date with the year (formatDue with { year: true }). */
export const formatDeadline = (deadline, language) => formatDue(deadline, language, { year: true });
