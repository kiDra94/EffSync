import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

// #179 (finding 5, D5): a teacher deletes their own uploads and the documents
// of the tasks they created; a graded submission stays, and another teacher's
// documents stay too. Four uploads: the route allows five a minute.
describe("Teachers delete documents (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const tokens: Record<string, string> = {};
  let taskId: number;

  const login = async (identifier: string) =>
    (
      (
        await request(app.getHttpServer())
          .post("/api/auth/login")
          .send({ identifier, password: "password123" })
          .expect(201)
      ).body as { token: string }
    ).token;
  const upload = async (who: string, name: string, task?: number) => {
    const call = request(app.getHttpServer())
      .post("/api/documents/upload")
      .set("Authorization", `Bearer ${tokens[who]}`)
      .attach("file", Buffer.from("Inhalt"), {
        filename: name,
        contentType: "text/plain",
      });
    if (task) call.field("taskId", String(task));
    return (await call.expect(201)).body as {
      document_id: number;
      permissions: { can_delete: boolean };
    };
  };
  const remove = (who: string, documentId: number) =>
    request(app.getHttpServer())
      .delete(`/api/documents/${documentId}`)
      .set("Authorization", `Bearer ${tokens[who]}`);
  const listedForTask = async (who: string) =>
    (
      await request(app.getHttpServer())
        .get(`/api/documents/by-task/${taskId}`)
        .set("Authorization", `Bearer ${tokens[who]}`)
        .expect(200)
    ).body as { document_id: number; permissions: { can_delete: boolean } }[];

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    prisma = app.get(PrismaService);
    for (const username of ["alehrerin", "pschmidt", "ffuchs"]) {
      tokens[username] = await login(username);
    }
    const anna = await prisma.users.findUniqueOrThrow({
      where: { username: "alehrerin" },
    });
    const felix = await prisma.users.findUniqueOrThrow({
      where: { username: "ffuchs" },
    });
    taskId = (
      await prisma.tasks.create({
        data: {
          title: "Abgabe zum Löschen",
          created_by: anna.user_id,
          task_members: { create: [{ user_id: felix.user_id }] },
        },
      })
    ).task_id;
  });

  afterAll(async () => {
    // the graded submission stays, linked to the task
    const links = await prisma.task_documents.findMany({
      where: { task_id: taskId },
    });
    await prisma.task_documents.deleteMany({ where: { task_id: taskId } });
    await prisma.documents.deleteMany({
      where: { document_id: { in: links.map((link) => link.document_id) } },
    });
    await prisma.tasks.deleteMany({ where: { task_id: taskId } });
    await app.close();
  });

  it("deletes the teacher's own upload, and another teacher can't", async () => {
    const own = await upload("alehrerin", "unterlage.txt");
    expect(own.permissions.can_delete).toBe(true);

    await remove("pschmidt", own.document_id).expect(403);
    await remove("alehrerin", own.document_id).expect(200);
    expect(
      await prisma.documents.findUnique({
        where: { document_id: own.document_id },
      }),
    ).toBeNull();
  });

  it("deletes a student's ungraded submission to the teacher's own task", async () => {
    const submission = await upload("ffuchs", "abgabe.txt", taskId);
    const listed = (await listedForTask("alehrerin")).find(
      (doc) => doc.document_id === submission.document_id,
    );
    expect(listed?.permissions.can_delete).toBe(true);

    await remove("pschmidt", submission.document_id).expect(403);
    await remove("alehrerin", submission.document_id).expect(200);
  });

  it("keeps a graded submission, also for the task's teacher", async () => {
    const submission = await upload("ffuchs", "bewertet.txt", taskId);
    await request(app.getHttpServer())
      .patch(`/api/documents/${submission.document_id}/grade`)
      .set("Authorization", `Bearer ${tokens.alehrerin}`)
      .send({ grade: "1", feedback: "Sehr gut" })
      .expect(200);
    const listed = (await listedForTask("alehrerin")).find(
      (doc) => doc.document_id === submission.document_id,
    );
    expect(listed?.permissions.can_delete).toBe(false);

    await remove("alehrerin", submission.document_id).expect(403);
    expect(
      await prisma.documents.findUnique({
        where: { document_id: submission.document_id },
      }),
    ).not.toBeNull();
  });
});
