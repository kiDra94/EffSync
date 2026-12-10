import { EmailService } from "./email.service";
import type { EmailLogRepository } from "./ports/email.repository";
import type { MailTransport } from "./ports/mail-transport";

// #161 (P4): the digest mail
describe("EmailService.sendDigestEmail", () => {
  let transport: { send: jest.Mock };
  let logs: { log: jest.Mock; sentSince: jest.Mock };
  let service: EmailService;

  beforeEach(() => {
    transport = { send: jest.fn().mockResolvedValue("m-1") };
    logs = { log: jest.fn(), sentSince: jest.fn() };
    service = new EmailService(
      logs as unknown as EmailLogRepository,
      transport as unknown as MailTransport,
    );
  });

  const sentMail = () =>
    (
      transport.send.mock.calls as [
        [{ to: string; subject: string; html: string }],
      ]
    )[0][0];

  it("lists the groups with their lines, chat rooms with their number and the rest as a count", async () => {
    await expect(
      service.sendDigestEmail(5, "laura@htl.at", "daily", {
        total: 16,
        sections: [
          {
            group: "tasks",
            lines: [{ text: 'Kommentar zu "<Referat>"', count: 1 }],
            more: 12,
          },
          {
            group: "chat",
            lines: [{ text: "💬 Anna: Bist du da?", count: 3 }],
            more: 0,
          },
        ],
      }),
    ).resolves.toBe(true);

    const mail = sentMail();
    expect(mail.to).toBe("laura@htl.at");
    expect(mail.subject).toBe("📬 Deine tägliche Zusammenfassung: 16 neu");
    expect(mail.html).toContain("✅ Aufgaben");
    expect(mail.html).toContain("Kommentar zu &quot;&lt;Referat&gt;&quot;");
    expect(mail.html).toContain("und 12 weitere");
    expect(mail.html).toContain(
      "<strong>3 neue Nachrichten</strong>, zuletzt: 💬 Anna: Bist du da?",
    );
    expect(mail.html).not.toContain("⏰ Fristen");
    expect(logs.log).toHaveBeenCalledWith(
      expect.objectContaining({ email_type: "digest", status: "sent" }),
    );
  });

  it("names the weekly digest", async () => {
    await service.sendDigestEmail(5, "laura@htl.at", "weekly", {
      total: 1,
      sections: [
        { group: "other", lines: [{ text: "Info", count: 1 }], more: 0 },
      ],
    });

    expect(sentMail().subject).toBe(
      "📬 Deine wöchentliche Zusammenfassung: 1 neu",
    );
    expect(sentMail().html).toContain("seit letzter Woche");
    expect(sentMail().html).toContain("1 ungelesene Benachrichtigung</strong>");
  });
});
