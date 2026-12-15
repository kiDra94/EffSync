/**
 * The e-mail digest (#161, F13): which users are due, the window they get,
 * and their unread notifications grouped like the bell (P4).
 */

export type DigestFrequency = "daily" | "weekly";

/** The time zone the digest runs in (P5). */
export const DIGEST_TIME_ZONE = "Europe/Vienna";

const DAY_MS = 24 * 60 * 60 * 1000;
const LINES_PER_GROUP = 10;

/** A stored frequency as one the digest knows; anything else is weekly (P3). */
export function digestFrequency(stored: string | null): DigestFrequency {
  return stored === "daily" ? "daily" : "weekly";
}

/** Daily users every day, weekly users on Mondays (Vienna time). */
export function isDigestDue(frequency: DigestFrequency, now: Date): boolean {
  if (frequency === "daily") return true;
  const weekday = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: DIGEST_TIME_ZONE,
  }).format(now);
  return weekday === "Mon";
}

/** From the last digest, or one day or one week back without one. */
export function digestWindowStart(
  frequency: DigestFrequency,
  lastDigestAt: Date | null,
  now: Date,
): Date {
  if (lastDigestAt) return lastDigestAt;
  return new Date(now.getTime() - (frequency === "daily" ? 1 : 7) * DAY_MS);
}

/** The groups of the digest mail, the same as the bell's. */
export type DigestGroup =
  "tasks" | "deadlines" | "documents" | "chat" | "other";

/** The bell's groups (frontend `utils/notifications.js`), in the mail's order. */
const DIGEST_GROUPS: DigestGroup[] = [
  "deadlines",
  "tasks",
  "documents",
  "chat",
  "other",
];

/** A notification's group, the same rule as the bell's. */
export function digestGroup(type: string | null): DigestGroup {
  const name = (type ?? "").toLowerCase();
  if (name === "task_deadline" || name === "task_overdue") return "deadlines";
  if (name.startsWith("task") || name === "mention") return "tasks";
  if (name.startsWith("document") || name.includes("grade")) return "documents";
  if (name.includes("chat")) return "chat";
  return "other";
}

/** A notification as the digest reads it. */
export interface DigestNotification {
  type: string | null;
  text: string | null;
  created_at: Date | null;
  chat_room_id: number | null;
}

/** One line of the mail; `count` > 1 for a chat room's messages. */
interface DigestLine {
  text: string;
  count: number;
}

/** One group of the digest mail, at most ten lines. */
export interface DigestSection {
  group: DigestGroup;
  lines: DigestLine[];
  /** Lines left out after the first ten ("und N weitere"). */
  more: number;
}

/**
 * The notifications (oldest first) as sections, newest line first. Chat
 * notifications become one line per room with their number and the newest
 * message (R5); without a room each is its own line.
 */
export function buildDigest(notifications: DigestNotification[]): {
  sections: DigestSection[];
  total: number;
} {
  const newestFirst = [...notifications].sort(
    (a, b) => (b.created_at?.getTime() ?? 0) - (a.created_at?.getTime() ?? 0),
  );
  const byGroup = new Map<DigestGroup, DigestLine[]>();
  const chatRooms = new Map<number, DigestLine>();
  for (const notification of newestFirst) {
    const group = digestGroup(notification.type);
    const lines = byGroup.get(group) ?? [];
    byGroup.set(group, lines);
    const roomId = notification.chat_room_id;
    if (group === "chat" && roomId !== null) {
      const room = chatRooms.get(roomId);
      if (room) {
        room.count++;
        continue;
      }
      const line = { text: notification.text ?? "", count: 1 };
      chatRooms.set(roomId, line);
      lines.push(line);
      continue;
    }
    lines.push({ text: notification.text ?? "", count: 1 });
  }
  const sections = DIGEST_GROUPS.filter((group) => byGroup.has(group)).map(
    (group) => {
      const lines = byGroup.get(group) ?? [];
      return {
        group,
        lines: lines.slice(0, LINES_PER_GROUP),
        more: Math.max(0, lines.length - LINES_PER_GROUP),
      };
    },
  );
  return { sections, total: notifications.length };
}
