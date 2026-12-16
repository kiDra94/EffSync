import type { Prisma } from "@prisma/client";

const author = {
  select: { user_id: true, email: true, firstname: true, lastname: true },
} as const;

type CommentRecord = Prisma.commentsGetPayload<object>;
type CommentWithAuthor = Prisma.commentsGetPayload<{
  include: { users: typeof author };
}>;

/** Discussion comments on a task (port; the `comments` table, decision Q16). */
export abstract class CommentRepository {
  abstract create(
    taskId: number,
    userId: number,
    content: string,
  ): Promise<CommentWithAuthor>;
  abstract findForTask(taskId: number): Promise<CommentWithAuthor[]>;
  abstract findOne(commentId: number): Promise<CommentRecord | null>;
  abstract update(
    commentId: number,
    content: string,
  ): Promise<CommentWithAuthor>;
  abstract delete(commentId: number): Promise<void>;

  // for the @mention mail (T09)
  abstract findMentionedUser(
    username: string,
  ): Promise<{ user_id: number; email: string } | null>;
  /**
   * Whether the user wants a mail when mentioned; yes unless they switched
   * it off.
   */
  abstract wantsMentionMail(userId: number): Promise<boolean>;
  abstract findUsername(userId: number): Promise<string | null>;
  /** The commented task with the people it involves (#161); null without it. */
  abstract findTask(taskId: number): Promise<CommentedTask | null>;
  /** The addresses for the comment mail (#161). */
  abstract findMailRecipients(
    userIds: number[],
  ): Promise<{ user_id: number; email: string | null }[]>;
}

/** The task of a comment, with the people its comment mails go to. */
export interface CommentedTask {
  task_id: number;
  title: string | null;
  created_by: number;
  assigned_to: number | null;
}
