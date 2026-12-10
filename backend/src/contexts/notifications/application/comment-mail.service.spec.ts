import { CommentMailService } from "./comment-mail.service";
import { EmailService } from "./email.service";
import type {
  EmailLogRepository,
  EmailPreferenceRepository,
} from "./ports/email.repository";
import type { MailTransport } from "./ports/mail-transport";

// #161 (F13): the comment mail, only with email_on_comment on and the digest
// off (P1, P6)
describe("CommentMailService", () => {
  let transport: { send: jest.Mock };
  let logs: { log: jest.Mock; sentSince: jest.Mock };
  let preferences: { find: jest.Mock; upsert: jest.Mock };
  let service: CommentMailService;
  const laura = { user_id: 5, email: "laura@htl.at" };

  beforeEach(() => {
    transport = { send: jest.fn().mockResolvedValue("m-1") };
    logs = { log: jest.fn(), sentSince: jest.fn() };
    preferences = { find: jest.fn(), upsert: jest.fn() };
    service = new CommentMailService(
      new EmailService(
        logs as unknown as EmailLogRepository,
        transport as unknown as MailTransport,
      ),
      preferences as unknown as EmailPreferenceRepository,
    );
  });

  const send = () =>
    service.sendCommentMail(laura, "anna", "Referat <1>", "Sieht gut aus");

  it("mails a user who switched comment mails on, with the commenter, task and excerpt", async () => {
    preferences.find.mockResolvedValue({
      email_on_comment: true,
      email_digest: false,
    });

    await expect(send()).resolves.toBe(true);

    const [[mail]] = transport.send.mock.calls as [
      [{ to: string; subject: string; html: string }],
    ];
    expect(mail.to).toBe("laura@htl.at");
    expect(mail.subject).toBe("💬 Neuer Kommentar: Referat <1>");
    expect(mail.html).toContain("<strong>anna</strong>");
    expect(mail.html).toContain("Referat &lt;1&gt;");
    expect(mail.html).toContain("Sieht gut aus");
    expect(logs.log).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 5,
        email_type: "comment",
        status: "sent",
      }),
    );
  });

  it("mails nobody without preferences, as comment mails start off (P1)", async () => {
    preferences.find.mockResolvedValue(null);

    await expect(send()).resolves.toBe(false);
    expect(transport.send).not.toHaveBeenCalled();
  });

  it("mails nobody with comment mails off", async () => {
    preferences.find.mockResolvedValue({
      email_on_comment: false,
      email_digest: false,
    });

    await expect(send()).resolves.toBe(false);
    expect(transport.send).not.toHaveBeenCalled();
  });

  it("leaves comments to the digest while it is on (P6)", async () => {
    preferences.find.mockResolvedValue({
      email_on_comment: true,
      email_digest: true,
    });

    await expect(send()).resolves.toBe(false);
    expect(transport.send).not.toHaveBeenCalled();
  });

  it("mails nobody without an address", async () => {
    await expect(
      service.sendCommentMail(
        { user_id: 5, email: null },
        "anna",
        "Referat",
        "x",
      ),
    ).resolves.toBe(false);
    expect(preferences.find).not.toHaveBeenCalled();
  });
});
