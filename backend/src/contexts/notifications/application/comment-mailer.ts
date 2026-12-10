import type { MailRecipient } from "./deadline-mailer";

/**
 * Mails a user about a new comment on a task they are involved in (#161,
 * F13), if they want comment mails and get no digest. task-management's
 * comments call it, like MentionMailer.
 */
export abstract class CommentMailer {
  /** true if a mail was sent. */
  abstract sendCommentMail(
    recipient: MailRecipient,
    commenterName: string,
    taskTitle: string,
    commentExcerpt: string,
  ): Promise<boolean>;
}
