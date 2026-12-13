import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { randomUUID } from "crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "fs";
import { join, resolve } from "path";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { SessionService } from "../src/contexts/identity-access/application/session.service";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

interface OutboxMail {
  to: string;
  subject: string;
}

// #174 SR11 (SECURITY_REVIEW.md L5, L6)
describe("Security: the uploads folder and @mentions (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const http = () => request(app.getHttpServer());
  const tokenOf = async (username: string) => {
    const { user_id } = await prisma.users.findUniqueOrThrow({
      where: { username },
    });
    return (await app.get(SessionService).signIn(user_id)).access.token;
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  // L5: documents from before the blobs lie as files in UPLOAD_DIR, which
  // was served without a login; the answers named the file
  describe("a document stored as a file", () => {
    const uploadDir = resolve(process.cwd(), process.env.UPLOAD_DIR as string);
    const fileName = `${randomUUID()}.txt`;
    const content = "SR11 alte Abgabe";
    let documentId: number;
    let student: string;

    beforeAll(async () => {
      if (!existsSync(uploadDir)) mkdirSync(uploadDir, { recursive: true });
      writeFileSync(join(uploadDir, fileName), content);
      documentId = (
        await prisma.documents.create({
          data: {
            name: "alte-abgabe.txt",
            mime_type: "text/plain",
            file_size: content.length,
            file_path: fileName,
            added_by: 4, // ffuchs
          },
        })
      ).document_id;
      student = await tokenOf("ffuchs");
    });

    afterAll(() => {
      rmSync(join(uploadDir, fileName), { force: true });
    });

    it("isn't served under /api/uploads/ any more, not even with a login", async () => {
      await http().get(`/api/uploads/${fileName}`).expect(404);
      await http()
        .get(`/api/uploads/${fileName}`)
        .set("Authorization", `Bearer ${student}`)
        .expect(404);
    });

    it("doesn't name its file in any answer", async () => {
      const one = await http()
        .get(`/api/documents/${documentId}`)
        .set("Authorization", `Bearer ${student}`)
        .expect(200);
      expect(one.body).not.toHaveProperty("file_path");
      expect(JSON.stringify(one.body)).not.toContain(fileName);

      const list = await http()
        .get("/api/documents")
        .set("Authorization", `Bearer ${student}`)
        .expect(200);
      expect(JSON.stringify(list.body)).not.toContain(fileName);
    });

    it("still downloads through the checked route", async () => {
      const res = await http()
        .get(`/api/documents/${documentId}/download`)
        .set("Authorization", `Bearer ${student}`)
        .buffer(true)
        .parse((response, done) => {
          let text = "";
          response.on("data", (chunk: Buffer) => (text += chunk.toString()));
          response.on("end", () => done(null, text));
        })
        .expect(200);
      expect(res.body).toBe(content);
    });
  });

  // L6: a mention mailed anyone, even someone who can't see the task
  describe("@mentions", () => {
    const outbox = process.env.MAIL_OUTBOX_DIR as string;
    // unique per run: the outbox keeps the mails of earlier runs
    const title = `SR11 Erwähnungen ${randomUUID().slice(0, 8)}`;
    const mentionMailsTo = (to: string) =>
      existsSync(outbox)
        ? readdirSync(outbox)
            .map(
              (file) =>
                JSON.parse(
                  readFileSync(join(outbox, file), "utf8"),
                ) as OutboxMail,
            )
            .filter((m) => m.to === to && m.subject.includes(title))
        : [];
    const emailOf = async (username: string) =>
      (await prisma.users.findUniqueOrThrow({ where: { username } })).email;

    it("reaches only mentioned users who see the task", async () => {
      // the teacher's task; Felix is a member, David sees nothing of it
      const { task_id } = await prisma.tasks.create({
        data: {
          title,
          created_by: 2,
          task_members: { create: { user_id: 4 } },
        },
      });

      await http()
        .post(`/api/tasks/${task_id}/comments`)
        .set("Authorization", `Bearer ${await tokenOf("alehrerin")}`)
        .send({ content: "Schaut euch das an @dwolf @ffuchs" })
        .expect(201);

      // the mails go out after the answer, one mention after the other:
      // once Felix's is there, David's would be too
      const felix = await emailOf("ffuchs");
      for (let i = 0; i < 50 && !mentionMailsTo(felix).length; i++) {
        await new Promise((done) => setTimeout(done, 100));
      }
      expect(mentionMailsTo(felix)).toHaveLength(1);
      expect(mentionMailsTo(await emailOf("dwolf"))).toEqual([]);
      expect(
        await prisma.notifications.count({
          where: { user_id: 6, text: { contains: title } },
        }),
      ).toBe(0);
    });
  });
});
