import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { GHOST_USER_ID } from "../../identity-access/application";
import {
  CommentMailer,
  MentionMailer,
  Notifier,
} from "../../notifications/application";
import { involvedUsersOf } from "./involved-users";
import {
  CommentRepository,
  type CommentedTask,
} from "./ports/comment.repository";
import { TaskRepository } from "./ports/task.repository";
import { TaskVisibilityService } from "./task-visibility.service";

const EXCERPT_LENGTH = 200;

/**
 * Discussion comments on a task (decision Q16: the `comments` table) with
 * the `@mention` mail (T09), and since #161 (F13) the comment notification
 * and the comment mail to the people the task involves.
 */
@Injectable()
export class CommentsService {
  private readonly logger = new Logger(CommentsService.name);

  constructor(
    private readonly comments: CommentRepository,
    private readonly tasks: TaskRepository,
    private readonly mailer: MentionMailer,
    private readonly commentMailer: CommentMailer,
    private readonly notifier: Notifier,
    private readonly visibility: TaskVisibilityService,
  ) {}

  /** The usernames mentioned with @ in a comment, without duplicates. */
  private detectMentions(text: string): string[] {
    const mentionRegex = /@(\w+)/g;
    const mentions: string[] = [];
    let match: RegExpExecArray | null;
    while ((match = mentionRegex.exec(text)) !== null) {
      mentions.push(match[1]);
    }
    return [...new Set(mentions)];
  }

  /**
   * Mails every mentioned user who sees the task (#174 SR11) except the
   * commenter, if they want mention
   * mails. Returns who got one, so they get no comment mail too (#161 P6);
   * a failed send doesn't count.
   */
  private async notifyMentionedUsers(
    text: string,
    commenterName: string,
    taskTitle: string,
    taskId: number,
    commenterUserId: number,
  ): Promise<Set<number>> {
    const mailed = new Set<number>();
    for (const username of this.detectMentions(text)) {
      try {
        const mentionedUser = await this.comments.findMentionedUser(username);
        if (
          mentionedUser &&
          mentionedUser.user_id !== commenterUserId &&
          mentionedUser.user_id !== GHOST_USER_ID &&
          // #174 SR11 (L6): only someone who sees the task; else a mention
          // mails anyone the task's title and the comment
          (await this.visibility.isVisible(taskId, mentionedUser.user_id)) &&
          (await this.comments.wantsMentionMail(mentionedUser.user_id))
        ) {
          const sent = await this.mailer.sendMentionEmail(
            mentionedUser.user_id,
            mentionedUser.email,
            commenterName,
            taskTitle,
            text.substring(0, EXCERPT_LENGTH),
          );
          // a failed mention mail leaves room for the comment mail
          if (sent) mailed.add(mentionedUser.user_id);
        }
      } catch (error) {
        // the other mentions still get their mail
        this.logger.error(`Error notifying mentioned user ${username}`, error);
      }
    }
    return mailed;
  }

  /**
   * #161 (P2, P6): the `task_comment` notification to the task's creator,
   * assignee and members except the author, then the comment mail to those
   * of them without a mention mail for it. One failure doesn't stop the rest.
   */
  private async notifyInvolvedUsers(
    task: CommentedTask,
    text: string,
    commenterName: string,
    taskTitle: string,
    commenterUserId: number,
    mentionMailed: Set<number>,
  ) {
    const recipients = (await involvedUsersOf(this.tasks, task)).filter(
      (id) => id !== commenterUserId,
    );
    if (recipients.length === 0) return;

    const notified = await Promise.allSettled(
      recipients.map((userId) =>
        this.notifier.notify({
          userId,
          type: "task_comment",
          text: `💬 ${commenterName} hat "${taskTitle}" kommentiert`,
        }),
      ),
    );
    notified.forEach((result, i) => {
      if (result.status === "rejected") {
        this.logger.error(
          `Comment notification to ${recipients[i]} failed`,
          result.reason,
        );
      }
    });

    const mailTo = recipients.filter((id) => !mentionMailed.has(id));
    if (mailTo.length === 0) return;
    const mailRecipients = await this.comments.findMailRecipients(mailTo);
    // in parallel, so a class-sized task doesn't wait for one send after another
    const mailed = await Promise.allSettled(
      mailRecipients.map((recipient) =>
        this.commentMailer.sendCommentMail(
          recipient,
          commenterName,
          taskTitle,
          text.substring(0, EXCERPT_LENGTH),
        ),
      ),
    );
    mailed.forEach((result, i) => {
      if (result.status === "rejected") {
        this.logger.error(
          `Comment mail to ${mailRecipients[i].user_id} failed`,
          result.reason,
        );
      }
    });
  }

  /**
   * The mention mails, then the comment notifications and mails. Never
   * throws: the comment is saved already.
   */
  private async notifyAbout(
    task: CommentedTask,
    content: string,
    commenterUserId: number,
  ) {
    try {
      const commenterName =
        (await this.comments.findUsername(commenterUserId)) ?? "User";
      const taskTitle = task.title || "Task";
      const mentionMailed = await this.notifyMentionedUsers(
        content,
        commenterName,
        taskTitle,
        task.task_id,
        commenterUserId,
      );
      await this.notifyInvolvedUsers(
        task,
        content,
        commenterName,
        taskTitle,
        commenterUserId,
        mentionMailed,
      );
    } catch (error) {
      this.logger.error("Error notifying about a comment", error);
    }
  }

  async create(taskId: number, userId: number, content: string) {
    const task = await this.comments.findTask(taskId);
    if (task === null) {
      throw new NotFoundException(`Task with ID ${taskId} not found!`);
    }
    const comment = await this.comments.create(taskId, userId, content);

    if (comment.content) {
      // after the answer, so a slow mail server never holds up the comment
      // (#161 review CM1)
      void this.notifyAbout(task, comment.content, userId);
    }
    return comment;
  }

  /** Only the author changes or deletes a comment. */
  async update(
    taskId: number,
    commentId: number,
    userId: number,
    content: string,
  ) {
    await this.ownComment(taskId, commentId, userId);
    return this.comments.update(commentId, content);
  }

  async remove(taskId: number, commentId: number, userId: number) {
    await this.ownComment(taskId, commentId, userId);
    await this.comments.delete(commentId);
  }

  private async ownComment(taskId: number, commentId: number, userId: number) {
    const comment = await this.comments.findOne(commentId);
    if (!comment || comment.task_id !== taskId) {
      throw new NotFoundException(`Comment ${commentId} not found`);
    }
    if (comment.created_by !== userId) {
      throw new ForbiddenException("Only the author may change this comment");
    }
    return comment;
  }
}
