/** Row shapes of the notifications ports (Prisma types, type-only, G1). */
import type { Prisma } from "@prisma/client";

/** A notification's row. */
export type NotificationRecord = Prisma.notificationsGetPayload<object>;
/** A user's e-mail preferences row. */
export type EmailPreferenceRecord = Prisma.email_preferencesGetPayload<object>;

/** A new notification for one user. */
export interface NewNotification {
  user_id: number;
  type: string;
  text: string;
  is_read?: boolean;
  /** #160: the chat message a chat_message notification is about */
  chat_room_id?: number;
  chat_message_id?: number;
}

/** What a user changes in their e-mail preferences. */
export interface EmailPreferenceChanges {
  email_on_deadline?: boolean;
  email_on_mention?: boolean;
  email_on_comment?: boolean;
  email_digest?: boolean;
  digest_frequency?: "daily" | "weekly";
  /** #161: set by the service only, when the digest is switched on */
  last_digest_at?: null;
}

/** One line of email_logs. */
export interface EmailLogEntry {
  user_id: number;
  recipient: string;
  subject: string;
  email_type: string;
  status: "sent" | "failed";
  error_message?: string;
}
