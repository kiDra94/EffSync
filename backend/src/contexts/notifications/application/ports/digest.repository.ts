import type { DigestNotification } from "../../domain/digest";

/** A user with the digest on (#161). */
export interface DigestSubscriber {
  user_id: number;
  email: string | null;
  digest_frequency: string | null;
  last_digest_at: Date | null;
}

/** What the digest job reads and writes (port, #161). */
export abstract class DigestRepository {
  /**
   * The database's current time. The windows are compared with created_at,
   * which the database sets, so they use its clock too (like #160's R1).
   */
  abstract now(): Promise<Date>;
  abstract findSubscribers(): Promise<DigestSubscriber[]>;
  /** The user's unread notifications with from <= created_at < to, oldest first. */
  abstract findUnreadBetween(
    userId: number,
    from: Date,
    to: Date,
  ): Promise<DigestNotification[]>;
  abstract markDigested(userId: number, at: Date): Promise<void>;
}
