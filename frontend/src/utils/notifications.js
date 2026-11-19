import { AlarmClock, Bell, FileText, MessagesSquare, SquareCheckBig } from '@lucide/vue';
import { intlLocale } from '@/i18n';

/**
 * #147 FE16: the notifications grouped by the types the backend sends
 * (task_*, document_*, chat_message, mention, info). The list's filters and
 * the bell use the same groups, icons and targets.
 */
export function notificationCategory(type) {
    const name = String(type ?? '').toLowerCase();
    if (name === 'task_deadline' || name === 'task_overdue') return 'deadlines';
    // mentions come from task comments
    if (name.startsWith('task') || name === 'mention') return 'tasks';
    if (name.startsWith('document') || name.includes('grade')) return 'documents';
    if (name.includes('chat')) return 'chat';
    return 'other';
}

const ICONS = { tasks: SquareCheckBig, deadlines: AlarmClock, documents: FileText, chat: MessagesSquare, other: Bell };

/** The icon of a notification's group. */
export const notificationIcon = (type) => ICONS[notificationCategory(type)];

const ROUTES = { tasks: 'TaskList', deadlines: 'TaskList', documents: 'DocumentList', chat: 'Chat' };

/** The page a notification is about; null when it is about none. */
export function notificationRoute(notification) {
    const name = ROUTES[notificationCategory(notification?.type)];
    return name ? { name } : null;
}

/**
 * The text to show: the server's (German, decision L3), or for a notice made
 * in the browser (a locked task) its message in the UI language.
 */
export function notificationText(notification, t) {
    return notification?.textKey ? t(notification.textKey, notification.params ?? {}) : (notification?.text ?? notification?.message ?? '');
}

/** "jetzt", "vor 5 Minuten", "vor 3 Stunden", then the date. */
export function notificationTime(timestamp, now, language) {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return '';
    const seconds = Math.round((now - date) / 1000);
    const locale = intlLocale(language);
    const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    if (seconds < 60) return relative.format(0, 'second');
    if (seconds < 3600) return relative.format(-Math.floor(seconds / 60), 'minute');
    if (seconds < 86400) return relative.format(-Math.floor(seconds / 3600), 'hour');
    return date.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
}
