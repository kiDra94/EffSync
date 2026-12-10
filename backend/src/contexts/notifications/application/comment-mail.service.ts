import { Injectable } from "@nestjs/common";
import type { MailRecipient } from "./deadline-mailer";
import { CommentMailer } from "./comment-mailer";
import { EmailService } from "./email.service";
import { EmailPreferenceRepository } from "./ports/email.repository";

/**
 * The comment mail (#161), only for users who switched it on (default: off,
 * P1). With the digest on, comments come in the digest instead (P6).
 */
@Injectable()
export class CommentMailService extends CommentMailer {
  constructor(
    private readonly email: EmailService,
    private readonly preferences: EmailPreferenceRepository,
  ) {
    super();
  }

  async sendCommentMail(
    recipient: MailRecipient,
    commenterName: string,
    taskTitle: string,
    commentExcerpt: string,
  ): Promise<boolean> {
    if (!recipient.email) return false;
    const preferences = await this.preferences.find(recipient.user_id);
    if (preferences?.email_on_comment !== true || preferences.email_digest) {
      return false;
    }
    return this.email.sendCommentEmail(
      recipient.user_id,
      recipient.email,
      commenterName,
      taskTitle,
      commentExcerpt,
    );
  }
}
