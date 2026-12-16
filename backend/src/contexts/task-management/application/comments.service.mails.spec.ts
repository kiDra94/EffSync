import { Test } from "@nestjs/testing";
import {
  CommentMailer,
  MentionMailer,
  Notifier,
} from "../../notifications/application";
import { CommentsService } from "./comments.service";
import { TaskVisibilityService } from "./task-visibility.service";
import { CommentRepository } from "./ports/comment.repository";
import { TaskRepository } from "./ports/task.repository";

// #161 (F13): a new comment notifies the task's creator, assignee and
// members in the app and mails those who want it; never the author, and no
// comment mail to whoever got the mention mail for it (P2, P6)
describe("CommentsService - comment notifications and mails", () => {
  const visibility = { isVisible: jest.fn() };
  let service: CommentsService;
  const users: Record<string, { user_id: number; email: string }> = {
    anna: { user_id: 2, email: "anna@example.com" },
    felix: { user_id: 5, email: "felix@example.com" },
  };

  const comments = {
    findTask: jest.fn(),
    create: jest.fn(),
    findUsername: jest.fn(),
    findMentionedUser: jest.fn(),
    wantsMentionMail: jest.fn(),
    findMailRecipients: jest.fn(),
  };
  const tasks = { findMemberIds: jest.fn() };
  const mentionMailer = { sendMentionEmail: jest.fn() };
  const commentMailer = { sendCommentMail: jest.fn() };
  const notifier = { notify: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    // task 1 "Referat": created by 2, assigned to 3, members 4 and 5
    comments.findTask.mockResolvedValue({
      task_id: 1,
      title: "Referat",
      created_by: 2,
      assigned_to: 3,
    });
    tasks.findMemberIds.mockResolvedValue([4, 5, 0]);
    comments.create.mockImplementation(
      (taskId: number, userId: number, content: string) => ({
        comment_id: 9,
        task_id: taskId,
        created_by: userId,
        content,
      }),
    );
    comments.findUsername.mockResolvedValue("ffuchs");
    comments.findMentionedUser.mockImplementation((name: string) =>
      Promise.resolve(users[name] ?? null),
    );
    comments.wantsMentionMail.mockResolvedValue(true);
    comments.findMailRecipients.mockImplementation((ids: number[]) =>
      Promise.resolve(ids.map((id) => ({ user_id: id, email: `u${id}@x.at` }))),
    );
    mentionMailer.sendMentionEmail.mockResolvedValue(true);
    visibility.isVisible.mockResolvedValue(true);
    commentMailer.sendCommentMail.mockResolvedValue(true);
    notifier.notify.mockResolvedValue(undefined);

    const module = await Test.createTestingModule({
      providers: [
        CommentsService,
        { provide: CommentRepository, useValue: comments },
        { provide: TaskRepository, useValue: tasks },
        { provide: MentionMailer, useValue: mentionMailer },
        { provide: CommentMailer, useValue: commentMailer },
        { provide: Notifier, useValue: notifier },
        { provide: TaskVisibilityService, useValue: visibility },
      ],
    }).compile();
    service = module.get(CommentsService);
  });

  const notified = () =>
    notifier.notify.mock.calls.map(
      ([request]) => (request as { userId: number }).userId,
    );
  const mailed = () =>
    commentMailer.sendCommentMail.mock.calls.map(
      ([recipient]) => (recipient as { user_id: number }).user_id,
    );

  // the notifications and mails run after the answer; with resolved mocks
  // they are done before the next timer
  const create = async (content: string) => {
    const comment = await service.create(1, 5, content);
    await new Promise((resolve) => setTimeout(resolve, 0));
    return comment;
  };

  it("notifies the creator, assignee and members, not the author or the ghost user", async () => {
    await create("Sieht gut aus");

    expect(notified().sort()).toEqual([2, 3, 4]);
    expect(notifier.notify).toHaveBeenCalledWith({
      userId: 2,
      type: "task_comment",
      text: '💬 ffuchs hat "Referat" kommentiert',
    });
  });

  it("offers the comment mail to the same people, with the excerpt", async () => {
    await create("Sieht gut aus");

    expect(mailed().sort()).toEqual([2, 3, 4]);
    expect(commentMailer.sendCommentMail).toHaveBeenCalledWith(
      { user_id: 2, email: "u2@x.at" },
      "ffuchs",
      "Referat",
      "Sieht gut aus",
    );
  });

  it("cuts the excerpt at 200 characters", async () => {
    await create("x".repeat(300));

    const [[, , , excerpt]] = commentMailer.sendCommentMail.mock.calls as [
      [unknown, string, string, string],
    ];
    expect(excerpt).toHaveLength(200);
  });

  it("sends no comment mail to whoever got the mention mail for it", async () => {
    await create("@anna bitte ansehen");

    expect(mentionMailer.sendMentionEmail).toHaveBeenCalledTimes(1);
    expect(mailed().sort()).toEqual([3, 4]);
    // the in-app notification still goes to everyone involved
    expect(notified().sort()).toEqual([2, 3, 4]);
  });

  // #174 SR11 (L6): a mention mails nobody who can't see the task
  it("sends no mention mail to someone who doesn't see the task", async () => {
    visibility.isVisible.mockResolvedValue(false);

    await create("@anna bitte ansehen");

    expect(visibility.isVisible).toHaveBeenCalledWith(1, 2);
    expect(mentionMailer.sendMentionEmail).not.toHaveBeenCalled();
  });

  it("still offers the comment mail to someone mentioned who wants no mention mails", async () => {
    comments.wantsMentionMail.mockResolvedValue(false);

    await create("@anna bitte ansehen");

    expect(mentionMailer.sendMentionEmail).not.toHaveBeenCalled();
    expect(mailed().sort()).toEqual([2, 3, 4]);
  });

  it("offers the comment mail when the mention mail failed", async () => {
    mentionMailer.sendMentionEmail.mockResolvedValue(false);

    await create("@anna bitte ansehen");

    expect(mailed().sort()).toEqual([2, 3, 4]);
  });

  it("answers before the mails are sent", async () => {
    let release: (sent: boolean) => void = () => undefined;
    commentMailer.sendCommentMail.mockReturnValue(
      new Promise<boolean>((resolve) => (release = resolve)),
    );

    const comment = await create("Sieht gut aus");

    expect(comment.comment_id).toBe(9);
    expect(commentMailer.sendCommentMail).toHaveBeenCalled();
    release(true);
  });

  it("keeps the comment when a notification or a mail fails", async () => {
    notifier.notify.mockRejectedValueOnce(new Error("socket"));
    commentMailer.sendCommentMail.mockRejectedValueOnce(new Error("smtp"));

    const comment = await create("Sieht gut aus");

    expect(comment.comment_id).toBe(9);
    // one failure doesn't stop the others
    expect(notifier.notify).toHaveBeenCalledTimes(3);
    expect(commentMailer.sendCommentMail).toHaveBeenCalledTimes(3);
  });

  it("keeps the comment when the recipients can't be read", async () => {
    tasks.findMemberIds.mockRejectedValue(new Error("db"));

    const comment = await create("Sieht gut aus");

    expect(comment.comment_id).toBe(9);
    expect(commentMailer.sendCommentMail).not.toHaveBeenCalled();
  });

  it("notifies nobody when the author is the only one involved", async () => {
    comments.findTask.mockResolvedValue({
      task_id: 1,
      title: "Allein",
      created_by: 5,
      assigned_to: 5,
    });
    tasks.findMemberIds.mockResolvedValue([]);

    await create("Notiz an mich");

    expect(notifier.notify).not.toHaveBeenCalled();
    expect(comments.findMailRecipients).not.toHaveBeenCalled();
  });
});
