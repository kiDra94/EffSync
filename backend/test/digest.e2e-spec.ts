import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { DigestService } from "../src/contexts/notifications/application/digest.service";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

interface OutboxMail {
  to: string;
  subject: string;
  html: string;
}

// #161 (F13, P4): the digest run against the database and the outbox. The
// run is started directly instead of waiting for 07:00; `today` only decides
// who is due (2026-12-14 is a Monday), the windows use the database's clock.
describe("E-mail digest (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let digests: DigestService;
  let userId: number;
  let address: string;
  const outbox = process.env.MAIL_OUTBOX_DIR as string;
  const monday = new Date("2026-12-14T06:00:00Z");
  const tuesday = new Date("2026-12-15T06:00:00Z");

  const digestMails = () =>
    readdirSync(outbox)
      .map(
        (file) =>
          JSON.parse(readFileSync(join(outbox, file), "utf8")) as OutboxMail,
      )
      .filter(
        (mail) =>
          mail.to === address && mail.subject.includes("Zusammenfassung"),
      );

  /** Unread notifications from an hour ago, after a digest two hours ago. */
  const setUp = async (preferences: object) => {
    await prisma.notifications.deleteMany({ where: { user_id: userId } });
    await prisma.email_preferences.upsert({
      where: { user_id: userId },
      create: { user_id: userId, ...preferences },
      update: preferences,
    });
    await prisma.$executeRaw`
      UPDATE "email_preferences"
      SET "last_digest_at" = LOCALTIMESTAMP - INTERVAL '2 hours'
      WHERE "user_id" = ${userId}`;
    await prisma.notifications.createMany({
      data: [
        { user_id: userId, type: "task_comment", text: "Digest: Kommentar" },
        {
          user_id: userId,
          type: "chat_message",
          text: "💬 Anna: Erste",
          chat_room_id: 901,
        },
        {
          user_id: userId,
          type: "chat_message",
          text: "💬 Anna: Zweite",
          chat_room_id: 901,
        },
        {
          user_id: userId,
          type: "task_assigned",
          text: "Digest: schon gelesen",
          is_read: true,
        },
        { user_id: userId, type: "task_assigned", text: "Digest: zu alt" },
      ],
    });
    await prisma.$executeRaw`
      UPDATE "notifications" SET "created_at" = LOCALTIMESTAMP - INTERVAL '1 hour'
      WHERE "user_id" = ${userId}`;
    await prisma.$executeRaw`
      UPDATE "notifications" SET "created_at" = LOCALTIMESTAMP - INTERVAL '3 hours'
      WHERE "user_id" = ${userId} AND "text" = 'Digest: zu alt'`;
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    prisma = app.get(PrismaService);
    digests = app.get(DigestService);
    mkdirSync(outbox, { recursive: true });
    const user = await prisma.users.findUniqueOrThrow({
      where: { username: "sschwaiger" },
    });
    userId = user.user_id;
    address = user.email;
  });

  afterAll(async () => {
    await prisma.notifications.deleteMany({ where: { user_id: userId } });
    await prisma.email_preferences.update({
      where: { user_id: userId },
      data: { email_digest: false, last_digest_at: null },
    });
    await app.close();
  });

  it("mails a daily user their unread notifications since the last digest, once", async () => {
    await setUp({ email_digest: true, digest_frequency: "daily" });
    const before = digestMails().length;

    await digests.sendDue(tuesday);

    const mails = digestMails().slice(before);
    expect(mails).toHaveLength(1);
    expect(mails[0].subject).toBe("📬 Deine tägliche Zusammenfassung: 3 neu");
    expect(mails[0].html).toContain("Digest: Kommentar");
    expect(mails[0].html).toContain(
      "<strong>2 neue Nachrichten</strong>, zuletzt: 💬 Anna:",
    );
    expect(mails[0].html).not.toContain("schon gelesen");
    expect(mails[0].html).not.toContain("zu alt");

    // the window moved: a second run has nothing new and sends nothing
    const preferences = await prisma.email_preferences.findUniqueOrThrow({
      where: { user_id: userId },
    });
    expect(preferences.last_digest_at).toEqual(expect.any(Date));
    await digests.sendDue(tuesday);
    expect(digestMails().slice(before)).toHaveLength(1);
  });

  it("mails a weekly user on Mondays only", async () => {
    await setUp({ email_digest: true, digest_frequency: "weekly" });
    const before = digestMails().length;

    await digests.sendDue(tuesday);
    expect(digestMails()).toHaveLength(before);

    await digests.sendDue(monday);
    const mails = digestMails().slice(before);
    expect(mails).toHaveLength(1);
    expect(mails[0].subject).toBe(
      "📬 Deine wöchentliche Zusammenfassung: 3 neu",
    );
  });

  it("mails nobody with the digest off", async () => {
    await setUp({ email_digest: false, digest_frequency: "daily" });
    const before = digestMails().length;

    await digests.sendDue(monday);

    expect(digestMails()).toHaveLength(before);
  });

  it("starts fresh when the digest is switched on again", async () => {
    await setUp({ email_digest: false, digest_frequency: "daily" });
    const token = (
      (
        await request(app.getHttpServer())
          .post("/api/auth/login")
          .send({ identifier: "sschwaiger", password: "password123" })
          .expect(201)
      ).body as { token: string }
    ).token;

    await request(app.getHttpServer())
      .put("/api/email-preferences")
      .set("Authorization", `Bearer ${token}`)
      .send({ email_digest: true })
      .expect(200);

    const preferences = await prisma.email_preferences.findUniqueOrThrow({
      where: { user_id: userId },
    });
    expect(preferences.last_digest_at).toBeNull();
  });
});
