import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { SessionService } from "../src/contexts/identity-access/application/session.service";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

type Doc = { document_id: number; linked_task_ids: number[] };

// #153 FG2 (G5, decision P2): GET /documents?task_id= gives the task panel
// only its task's documents, with the same access rules and fields as the
// list the panel filtered in the browser before
describe("Documents filtered by task (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let admin: string;
  let teacher: string;
  let student: string;
  let classmate: string;
  let taskId: number;
  let otherTaskId: number;
  const uploaded: number[] = [];
  // in both task titles, so the cleanup finds their notifications
  const stamp = `#153-${Date.now()}`;

  // four users: tokens straight from the service, past the login's limit of
  // 3 a minute (as task-member-rights.e2e-spec.ts does)
  const login = async (username: string) =>
    (await app.get(SessionService).signIn(await idOf(username))).access.token;
  const get = (url: string, token: string) =>
    request(app.getHttpServer())
      .get(url)
      .set("Authorization", `Bearer ${token}`);
  const post = (url: string, token: string, body: object) =>
    request(app.getHttpServer())
      .post(url)
      .set("Authorization", `Bearer ${token}`)
      .send(body);
  const upload = async (token: string, name: string, task?: number) => {
    const req = request(app.getHttpServer())
      .post("/api/documents/upload")
      .set("Authorization", `Bearer ${token}`)
      .attach("file", Buffer.from("%PDF-1.4 Abgabe"), name);
    const doc = (
      await (task ? req.field("taskId", String(task)) : req).expect(201)
    ).body as Doc;
    uploaded.push(doc.document_id);
    return doc;
  };
  const idOf = async (username: string) =>
    (await prisma.users.findFirstOrThrow({ where: { username } })).user_id;
  const ids = (docs: Doc[]) => docs.map((d) => d.document_id);
  /** Today's answer: the whole list, filtered in the test as the panel did. */
  const filteredInBrowser = async (token: string, task: number) =>
    ((await get("/api/documents", token).expect(200)).body as Doc[]).filter(
      (d) => d.linked_task_ids.includes(task),
    );
  const filtered = async (token: string, task: number) =>
    (await get(`/api/documents?task_id=${task}`, token).expect(200))
      .body as Doc[];

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    prisma = app.get(PrismaService);
    admin = await login("adminadmin");
    teacher = await login("alehrerin");
    student = await login("ffuchs");
    classmate = await login("lgruber");

    const task = async (title: string, assignee: number) =>
      (
        (
          await post("/api/tasks", teacher, {
            title: `${title} ${stamp}`,
            deadline: "2026-12-20",
            assigned_to: assignee,
          }).expect(201)
        ).body as { task_id: number }
      ).task_id;
    taskId = await task("Filter-Abgabe", await idOf("ffuchs"));
    otherTaskId = await task("Andere Abgabe", await idOf("ffuchs"));
    await post(`/api/tasks/${taskId}/members`, teacher, {
      user_id: await idOf("lgruber"),
    }).expect(201);

    await upload(student, "eigene.pdf", taskId);
    await upload(classmate, "mitschuelerin.pdf", taskId);
    await upload(student, "andere-aufgabe.pdf", otherTaskId);
    await upload(student, "ohne-aufgabe.pdf");
  });

  afterAll(async () => {
    // the member and upload notifications too: task-rules.e2e-spec.ts reads
    // a user's first "task_member_added" (found by act in FG4)
    await prisma.notifications.deleteMany({
      where: {
        OR: [
          { text: { contains: stamp } },
          // the uploads name the task by id: "… hochgeladen (Task #12)."
          ...[taskId, otherTaskId]
            .filter(Boolean)
            .map((id) => ({ text: { contains: `(Task #${id})` } })),
        ],
      },
    });
    await prisma.task_documents.deleteMany({
      where: { document_id: { in: uploaded } },
    });
    await prisma.documents.deleteMany({
      where: { document_id: { in: uploaded } },
    });
    // the tasks go too, so later suites see the seed's tasks only
    // FG2 review: only the tasks beforeAll got to create
    for (const task of [taskId, otherTaskId].filter(Boolean)) {
      await request(app.getHttpServer())
        .delete(`/api/tasks/${task}`)
        .set("Authorization", `Bearer ${teacher}`)
        .expect(200);
    }
    await app.close();
  });

  it("gives every role the same documents as today's list filtered by task", async () => {
    for (const token of [student, classmate, teacher, admin]) {
      expect(await filtered(token, taskId)).toEqual(
        await filteredInBrowser(token, taskId),
      );
    }
  });

  it("gives a student only their own documents of the task, not a classmate's", async () => {
    const docs = await filtered(student, taskId);
    expect(docs).toHaveLength(1);
    expect(docs[0]).toMatchObject({ name: "eigene.pdf" });
    expect(docs[0].linked_task_ids).toEqual([taskId]);
  });

  it("gives the teacher every submission of the task and nothing else", async () => {
    const names = (await filtered(teacher, taskId)).map(
      (d) => (d as Doc & { name: string }).name,
    );
    expect(names.sort()).toEqual(["eigene.pdf", "mitschuelerin.pdf"]);
  });

  it("answers an empty list for a task without visible documents", async () => {
    expect(await filtered(student, 999999)).toEqual([]);
  });

  it("refuses a task id that isn't a positive whole number", async () => {
    for (const value of ["abc", "0", "-1", "1.5"]) {
      await get(`/api/documents?task_id=${value}`, teacher).expect(400);
    }
  });

  it("still lists every visible document without the filter", async () => {
    const all = ids(
      (await get("/api/documents", student).expect(200)).body as Doc[],
    );
    const own = uploaded.filter((_, i) => i !== 1); // not the classmate's
    expect(all).toEqual(expect.arrayContaining(own));
    expect(all).not.toContain(uploaded[1]);
  });
});
