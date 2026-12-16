import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

interface OutboxMail {
  to: string;
  subject: string;
  html: string;
}

// #161 (F13, P2, P6): a comment notifies the task's creator, assignee and
// members, and mails those with comment mails on and the digest off. The
// mails go out after the comment's answer.
describe("Comment notifications and mails (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let felixToken: string;
  let taskId: number;
  const outbox = process.env.MAIL_OUTBOX_DIR as string;
  const title = `Kommentar-Mails #161 ${Date.now()}`;
  const ids: Record<string, number> = {};
  const emails: Record<string, string> = {};

  const login = async (identifier: string) =>
    (
      (
        await request(app.getHttpServer())
          .post("/api/auth/login")
          .send({ identifier, password: "password123" })
          .expect(201)
      ).body as { token: string }
    ).token;

  const mailsTo = (name: string) =>
    readdirSync(outbox)
      .map(
        (file) =>
          JSON.parse(readFileSync(join(outbox, file), "utf8")) as OutboxMail,
      )
      .filter(
        (mail) => mail.to === emails[name] && mail.subject.includes(title),
      );

  // the notifications and mails go out after the answer: Peter (assignee,
  // comment mails on, never mentioned) gets one for every comment, after the
  // mention mails and the notifications; the other comment mails are sent
  // alongside his, so a short wait after it covers them
  const comment = async (content: string) => {
    const before = mailsTo("pschmidt").length;
    await request(app.getHttpServer())
      .post(`/api/tasks/${taskId}/comments`)
      .set("Authorization", `Bearer ${felixToken}`)
      .send({ content })
      .expect(201);
    for (let attempt = 0; mailsTo("pschmidt").length === before; attempt++) {
      if (attempt === 50) throw new Error("no comment mail to Peter");
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  };

  const preferences = (name: string, data: object) =>
    prisma.email_preferences.upsert({
      where: { user_id: ids[name] },
      create: { user_id: ids[name], ...data },
      update: data,
    });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    prisma = app.get(PrismaService);
    mkdirSync(outbox, { recursive: true });
    for (const username of ["alehrerin", "pschmidt", "ffuchs", "lgruber"]) {
      const user = await prisma.users.findUniqueOrThrow({
        where: { username },
      });
      ids[username] = user.user_id;
      emails[username] = user.email;
    }
    // Anna created it, Peter does it, Felix and Laura are members
    taskId = (
      await prisma.tasks.create({
        data: {
          title,
          created_by: ids.alehrerin,
          assigned_to: ids.pschmidt,
          task_members: {
            create: [{ user_id: ids.ffuchs }, { user_id: ids.lgruber }],
          },
        },
      })
    ).task_id;
    felixToken = await login("ffuchs");
  });

  beforeEach(async () => {
    await preferences("alehrerin", {
      email_on_comment: true,
      email_on_mention: true,
      email_digest: false,
    });
    await preferences("pschmidt", {
      email_on_comment: true,
      email_digest: false,
    });
    await preferences("lgruber", {
      email_on_comment: false,
      email_digest: false,
    });
    await preferences("ffuchs", {
      email_on_comment: true,
      email_digest: false,
    });
  });

  afterAll(async () => {
    // the digest e2e mustn't find Anna's digest on
    await preferences("alehrerin", { email_digest: false });
    await prisma.notifications.deleteMany({
      where: { type: "task_comment", text: { contains: title } },
    });
    await app.close();
  });

  it("notifies everyone involved but the author, and mails only those who want it", async () => {
    await comment("Erster Entwurf ist hochgeladen");

    const notified = await prisma.notifications.findMany({
      where: { type: "task_comment", text: { contains: title } },
      select: { user_id: true, text: true },
    });
    expect(notified.map((n) => n.user_id).sort()).toEqual(
      [ids.alehrerin, ids.pschmidt, ids.lgruber].sort(),
    );
    expect(notified[0].text).toBe(`💬 ffuchs hat "${title}" kommentiert`);

    const [annaMail] = mailsTo("alehrerin");
    expect(annaMail.subject).toBe(`💬 Neuer Kommentar: ${title}`);
    expect(annaMail.html).toContain("Erster Entwurf ist hochgeladen");
    expect(mailsTo("pschmidt")).toHaveLength(1);
    // comment mails off, and never the author
    expect(mailsTo("lgruber")).toHaveLength(0);
    expect(mailsTo("ffuchs")).toHaveLength(0);
  });

  it("sends a mentioned user the mention mail only", async () => {
    const before = mailsTo("alehrerin").length;

    await comment("@alehrerin bitte nochmal ansehen");

    const added = mailsTo("alehrerin").slice(before);
    expect(added).toHaveLength(1);
    expect(added[0].subject).toBe(`📢 Du wurdest erwähnt: ${title}`);
  });

  it("leaves comments to the digest while it is on", async () => {
    await preferences("alehrerin", { email_digest: true });
    const before = mailsTo("alehrerin").length;

    await comment("Noch eine Kleinigkeit");

    expect(mailsTo("alehrerin")).toHaveLength(before);
    // the notification is still there for the digest
    expect(
      await prisma.notifications.count({
        where: {
          user_id: ids.alehrerin,
          type: "task_comment",
          text: { contains: title },
        },
      }),
    ).toBe(3);
  });
});
