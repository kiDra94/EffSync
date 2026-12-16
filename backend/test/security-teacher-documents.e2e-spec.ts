import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { SessionService } from "../src/contexts/identity-access/application/session.service";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

// #174 SR8 (decision S3): a student's private tasks are hidden from teachers
// (decision I5), so are the documents linked to them. A teacher reads a
// task's documents only when they see the task; documents without a task,
// their own and shared ones stay as they were. Admin and Superuser read all.
describe("Security: teachers and documents of private tasks (e2e)", () => {
  let app: INestApplication<App>;
  type Who = { token: string; id: number };
  let student: Who; // ffuchs
  let teacher: Who; // alehrerin
  let admin: Who; // the Superuser

  let privateTask: number;
  let privateDoc: number;
  let looseDoc: number;
  let classTask: number;
  let classDoc: number;
  let memberTask: number;
  let memberDoc: number;

  const signIn = async (username: string): Promise<Who> => {
    const { user_id: id } = await app
      .get(PrismaService)
      .users.findUniqueOrThrow({ where: { username } });
    return {
      token: (await app.get(SessionService).signIn(id)).access.token,
      id,
    };
  };
  const get = (url: string, who: Who) =>
    request(app.getHttpServer())
      .get(url)
      .set("Authorization", `Bearer ${who.token}`);
  const newTask = async (who: Who, title: string) =>
    (
      (
        await request(app.getHttpServer())
          .post("/api/tasks")
          .set("Authorization", `Bearer ${who.token}`)
          .send({ title, deadline: "2030-01-01T10:00:00.000Z" })
          .expect(201)
      ).body as { task_id: number }
    ).task_id;
  const upload = async (name: string, taskId?: number) => {
    const req = request(app.getHttpServer())
      .post("/api/documents/upload")
      .set("Authorization", `Bearer ${student.token}`);
    if (taskId !== undefined) void req.field("taskId", String(taskId));
    return (
      (
        await req
          .attach("file", Buffer.from(`SR8 ${name}`), {
            filename: name,
            contentType: "text/plain",
          })
          .expect(201)
      ).body as { document_id: number }
    ).document_id;
  };
  const listed = async (who: Who, query = "") =>
    (
      (await get(`/api/documents${query}`, who).expect(200)).body as {
        document_id: number;
      }[]
    ).map((doc) => doc.document_id);

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    student = await signIn("ffuchs");
    teacher = await signIn("alehrerin");
    admin = await signIn("adminadmin");

    // the student's own to-do, nobody else on it, with a file
    privateTask = await newTask(student, "SR8 private to-do");
    privateDoc = await upload("privat.txt", privateTask);
    // a file without a task
    looseDoc = await upload("lose.txt");
    // the teacher's task with the student as member, with a file
    classTask = await newTask(teacher, "SR8 class task");
    await request(app.getHttpServer())
      .post(`/api/tasks/${classTask}/members`)
      .set("Authorization", `Bearer ${teacher.token}`)
      .send({ user_id: student.id })
      .expect(201);
    classDoc = await upload("abgabe.txt", classTask);
    // the student's task with the teacher as member: the teacher sees it
    // only through the membership, not as creator or assignee
    memberTask = await newTask(student, "SR8 task with the teacher");
    await request(app.getHttpServer())
      .post(`/api/tasks/${memberTask}/members`)
      .set("Authorization", `Bearer ${student.token}`)
      .send({ user_id: teacher.id })
      .expect(201);
    memberDoc = await upload("mitglied.txt", memberTask);
    // graded by the Superuser, so a release for a new upload could follow
    await request(app.getHttpServer())
      .patch(`/api/documents/${privateDoc}/grade`)
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ grade: "2" })
      .expect(200);
  });

  afterAll(async () => {
    await app.close();
  });

  describe("a teacher who doesn't see the private task", () => {
    it("doesn't list its document, also not filtered by the task", async () => {
      expect(await listed(teacher)).not.toContain(privateDoc);
      expect(await listed(teacher, `?task_id=${privateTask}`)).toEqual([]);
    });

    it("can't open, download or list it by the task", async () => {
      await get(`/api/documents/${privateDoc}`, teacher).expect(403);
      await get(`/api/documents/${privateDoc}/download`, teacher).expect(403);
      await get(`/api/documents/by-task/${privateTask}`, teacher).expect(403);
    });

    it("can't grade it or release it for a new upload", async () => {
      const prisma = app.get(PrismaService);
      const taskState = () =>
        prisma.tasks.findUniqueOrThrow({
          where: { task_id: privateTask },
          select: { status: true, is_locked: true, deadline: true },
        });
      const before = await taskState();
      const patch = (url: string, body: object) =>
        request(app.getHttpServer())
          .patch(url)
          .set("Authorization", `Bearer ${teacher.token}`)
          .send(body);
      await patch(`/api/documents/${privateDoc}/grade`, { grade: "5" }).expect(
        403,
      );
      await patch(`/api/documents/${privateDoc}/allow-resubmit`, {}).expect(
        403,
      );
      const stored = await prisma.documents.findUniqueOrThrow({
        where: { document_id: privateDoc },
      });
      expect(stored.grade).toBe("2");
      expect(await taskState()).toEqual(before);
    });
  });

  describe("what stays as it was", () => {
    it("a teacher reads the files of a task they see only as a member", async () => {
      expect(await listed(teacher)).toContain(memberDoc);
      await get(`/api/documents/${memberDoc}`, teacher).expect(200);
      const byTask = (
        await get(`/api/documents/by-task/${memberTask}`, teacher).expect(200)
      ).body as { document_id: number }[];
      expect(byTask.map((doc) => doc.document_id)).toEqual([memberDoc]);
    });

    it("a teacher still reads a file without a task and the files of their own task", async () => {
      const all = await listed(teacher);
      expect(all).toEqual(expect.arrayContaining([looseDoc, classDoc]));
      expect(await listed(teacher, `?task_id=${classTask}`)).toEqual([
        classDoc,
      ]);
      await get(`/api/documents/${looseDoc}`, teacher).expect(200);
      await get(`/api/documents/${classDoc}/download`, teacher).expect(200);
      const byTask = (
        await get(`/api/documents/by-task/${classTask}`, teacher).expect(200)
      ).body as { document_id: number }[];
      expect(byTask.map((doc) => doc.document_id)).toEqual([classDoc]);
    });

    it("the Superuser reads the private task's document", async () => {
      expect(await listed(admin)).toEqual(
        expect.arrayContaining([privateDoc, looseDoc, classDoc]),
      );
      await get(`/api/documents/${privateDoc}`, admin).expect(200);
      await get(`/api/documents/${privateDoc}/download`, admin).expect(200);
      await get(`/api/documents/by-task/${privateTask}`, admin).expect(200);
    });

    it("the student reads their own", async () => {
      expect(await listed(student)).toEqual(
        expect.arrayContaining([privateDoc, looseDoc, classDoc]),
      );
      await get(`/api/documents/${privateDoc}/download`, student).expect(200);
    });
  });
});
