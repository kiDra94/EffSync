/**
 * #147 FE12 (frames 12-2, 11-2): the chat's rooms and timeline. Rooms come
 * from GET /chat-rooms with their members and, since decision K10, their
 * newest message in `chat_messages[0]`.
 */
import { formatDateKey } from '@/composables/useCalendarUtils';
import { intlLocale } from '@/i18n';

const roomId = (room) => room.room_id ?? room.id;

/** The room's kind from its data (GOALS.md M21), not from its member count. */
export function roomKind(room) {
  if (room.task_id) return 'task';
  if (room.class_id) return 'class';
  if (room.is_private) return 'direct';
  return 'group';
}

/** The other person of a direct chat, or null. */
export function otherMember(room, userId) {
  return room.chat_room_users?.find((member) => Number(member.user_id) !== Number(userId))?.users ?? null;
}

/** A user's full name, else the username, else an empty string. */
export const fullName = (user) => [user?.firstname, user?.lastname].filter(Boolean).join(' ') || user?.username || '';

/** A room's name; a direct chat is named after the other person. */
export function roomName(room, userId, t) {
  if (room.name) return room.name;
  const other = otherMember(room, userId);
  return other ? fullName(other) : t('chat.direct');
}

const timeOf = (message) => new Date(message?.created_at ?? message?.createdAt ?? 0).getTime();

/** The newest message: from the ones loaded for the room, else from the room list (K10). */
export function lastMessageOf(room, messagesByRoom) {
  const loaded = messagesByRoom?.[roomId(room)];
  const candidates = [loaded?.[loaded.length - 1], room.chat_messages?.[0]].filter(Boolean);
  if (!candidates.length) return null;
  return candidates.reduce((a, b) => (timeOf(b) > timeOf(a) ? b : a));
}

/** Rooms by their newest message, the ones without one after them by creation. */
export function sortRooms(rooms, messagesByRoom) {
  const at = (room) => {
    const last = lastMessageOf(room, messagesByRoom);
    return last ? [1, timeOf(last)] : [0, new Date(room.created_at ?? 0).getTime()];
  };
  return [...rooms].sort((a, b) => {
    const [ha, ta] = at(a);
    const [hb, tb] = at(b);
    return hb - ha || tb - ta;
  });
}

const dayDiff = (date, now) => {
  const start = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((start(now) - start(date)) / 86400000);
};

/** The time in the room list: 09:12 today, "gestern", the weekday within a week, else the date. */
export function messageTime(date, now, language, t) {
  const locale = intlLocale(language);
  const days = dayDiff(date, now);
  if (days <= 0) return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(date);
  if (days === 1) return t('chat.yesterday');
  if (days < 7) return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date).replace(/\.$/, '');
  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit' }).format(date);
}

/** The separator between days: "Heute", "Gestern", else "Montag, 16. November". */
export function dayLabel(date, now, language, t) {
  const days = dayDiff(date, now);
  if (days === 0) return t('chat.today');
  if (days === 1) return t('chat.yesterdayTitle');
  return new Intl.DateTimeFormat(intlLocale(language), { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
}

const RUN_MS = 5 * 60 * 1000;

/**
 * The conversation as day separators and messages; `first` marks the start
 * of a run by one author (within five minutes), which shows the name, `last`
 * its end, where an own message shows the time.
 */
export function timeline(messages, userId, now, language, t) {
  const items = [];
  let lastDay = null;
  let previous = null;
  for (const message of messages) {
    const date = new Date(message.created_at ?? message.createdAt);
    const day = formatDateKey(date);
    if (day !== lastDay) {
      items.push({ type: 'day', key: `day-${day}`, label: dayLabel(date, now, language, t) });
      lastDay = day;
      previous = null;
    }
    const author = Number(message.user_id ?? message.senderId);
    const first = !previous || Number(previous.user_id ?? previous.senderId) !== author || date - new Date(previous.created_at ?? previous.createdAt) > RUN_MS;
    if (!first && items.length) items[items.length - 1].last = false;
    items.push({ type: 'message', key: `m-${message.message_id ?? message.id}`, message, own: author === Number(userId), first, last: true });
    previous = message;
  }
  return items;
}

/** The document a message carries ("document:<id>", decision K12), or null. */
export function attachmentId(filePath) {
  const match = /^document:(\d+)$/.exec(filePath ?? '');
  return match ? Number(match[1]) : null;
}
