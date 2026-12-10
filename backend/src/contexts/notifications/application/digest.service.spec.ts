import { DigestService } from "./digest.service";
import type { EmailService } from "./email.service";
import type {
  DigestRepository,
  DigestSubscriber,
} from "./ports/digest.repository";

// #161 (F13, P4): who gets a digest, over which window, and when the window
// moves
describe("DigestService", () => {
  const dbNow = new Date("2026-12-14T07:00:00Z");
  const monday = new Date("2026-12-14T06:00:00Z");
  const tuesday = new Date("2026-12-15T06:00:00Z");
  let digests: {
    now: jest.Mock;
    findSubscribers: jest.Mock;
    findUnreadBetween: jest.Mock;
    markDigested: jest.Mock;
  };
  let email: { sendDigestEmail: jest.Mock };
  let service: DigestService;

  const subscriber = (
    changes: Partial<DigestSubscriber> = {},
  ): DigestSubscriber => ({
    user_id: 5,
    email: "laura@htl.at",
    digest_frequency: "daily",
    last_digest_at: null,
    ...changes,
  });
  const unread = [
    {
      type: "task_comment",
      text: "💬 anna hat kommentiert",
      created_at: new Date("2026-12-14T05:00:00Z"),
      chat_room_id: null,
    },
  ];

  beforeEach(() => {
    digests = {
      now: jest.fn().mockResolvedValue(dbNow),
      findSubscribers: jest.fn().mockResolvedValue([subscriber()]),
      findUnreadBetween: jest.fn().mockResolvedValue(unread),
      markDigested: jest.fn(),
    };
    email = { sendDigestEmail: jest.fn().mockResolvedValue(true) };
    service = new DigestService(
      digests as unknown as DigestRepository,
      email as unknown as EmailService,
    );
  });

  it("mails a daily user their unread notifications of the last day", async () => {
    await expect(service.sendDue(tuesday)).resolves.toBe(1);

    expect(digests.findUnreadBetween).toHaveBeenCalledWith(
      5,
      new Date("2026-12-13T07:00:00Z"),
      dbNow,
    );
    expect(email.sendDigestEmail).toHaveBeenCalledWith(
      5,
      "laura@htl.at",
      "daily",
      {
        total: 1,
        sections: [
          {
            group: "tasks",
            lines: [{ text: "💬 anna hat kommentiert", count: 1 }],
            more: 0,
          },
        ],
      },
    );
    expect(digests.markDigested).toHaveBeenCalledWith(5, dbNow);
  });

  it("starts the window at the last digest", async () => {
    const last = new Date("2026-12-12T06:00:00Z");
    digests.findSubscribers.mockResolvedValue([
      subscriber({ last_digest_at: last }),
    ]);

    await service.sendDue(tuesday);

    expect(digests.findUnreadBetween).toHaveBeenCalledWith(5, last, dbNow);
  });

  it("mails a weekly user on Mondays only, over the last week", async () => {
    digests.findSubscribers.mockResolvedValue([
      subscriber({ digest_frequency: "weekly" }),
    ]);

    await expect(service.sendDue(tuesday)).resolves.toBe(0);
    expect(digests.findUnreadBetween).not.toHaveBeenCalled();
    expect(digests.markDigested).not.toHaveBeenCalled();

    await expect(service.sendDue(monday)).resolves.toBe(1);
    expect(digests.findUnreadBetween).toHaveBeenCalledWith(
      5,
      new Date("2026-12-07T07:00:00Z"),
      dbNow,
    );
    expect(email.sendDigestEmail).toHaveBeenCalledWith(
      5,
      "laura@htl.at",
      "weekly",
      expect.anything(),
    );
  });

  it("treats an old monthly value as weekly", async () => {
    digests.findSubscribers.mockResolvedValue([
      subscriber({ digest_frequency: "monthly" }),
    ]);

    await expect(service.sendDue(tuesday)).resolves.toBe(0);
    await expect(service.sendDue(monday)).resolves.toBe(1);
  });

  it("sends nothing when there is nothing new, but moves the window", async () => {
    digests.findUnreadBetween.mockResolvedValue([]);

    await expect(service.sendDue(tuesday)).resolves.toBe(0);

    expect(email.sendDigestEmail).not.toHaveBeenCalled();
    expect(digests.markDigested).toHaveBeenCalledWith(5, dbNow);
  });

  it("keeps the window when the mail fails, so the next run includes it", async () => {
    email.sendDigestEmail.mockResolvedValue(false);

    await expect(service.sendDue(tuesday)).resolves.toBe(0);

    expect(digests.markDigested).not.toHaveBeenCalled();
  });

  it("goes on with the next user when one fails", async () => {
    digests.findSubscribers.mockResolvedValue([
      subscriber({ user_id: 4 }),
      subscriber({ user_id: 5 }),
    ]);
    digests.findUnreadBetween
      .mockRejectedValueOnce(new Error("db"))
      .mockResolvedValueOnce(unread);

    await expect(service.sendDue(tuesday)).resolves.toBe(1);

    expect(digests.markDigested).toHaveBeenCalledTimes(1);
    expect(digests.markDigested).toHaveBeenCalledWith(5, dbNow);
  });

  it("moves the window of a user without an address, without a mail", async () => {
    digests.findSubscribers.mockResolvedValue([subscriber({ email: null })]);

    await expect(service.sendDue(tuesday)).resolves.toBe(0);

    expect(email.sendDigestEmail).not.toHaveBeenCalled();
    expect(digests.markDigested).toHaveBeenCalledWith(5, dbNow);
  });
});
