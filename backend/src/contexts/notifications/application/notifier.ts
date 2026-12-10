/** A notification for one user (T44, T72). */
export interface NotificationRequest {
  userId: number;
  type: string;
  text: string;
  /** #160: the chat message it is about, so reading the room reads it */
  chat?: { roomId: number; messageId: number };
}

/**
 * The notifications context's application port (GOALS.md M16): other
 * contexts notify users only through it. InAppNotifier implements it (M23).
 */
export abstract class Notifier {
  abstract notify(request: NotificationRequest): Promise<void>;
  /**
   * #160: the user has read a chat room up to a message (all of it with
   * null, e.g. when leaving); its chat notifications up to there are read too.
   */
  abstract markChatRead(
    userId: number,
    roomId: number,
    upToMessageId: number | null,
  ): Promise<void>;
}
