import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { createTestApp } from "./setup/create-test-app";

// #174 SR3 (SECURITY_REVIEW.md Vuln 4, L4): no task route hands a member
// another student's submission, grade or file, and a subtask doesn't reveal
// a parent its reader can't see, nor the people's e-mail addresses.
describe("Security: what task reads reveal (e2e)", () => {
  let app: INestApplication<App>;
  type Who = { token: string; id: number };
  let teacher: Who;
  let reader: Who; // student A
  let submitter: Who; // student B

  const FEEDBACK = "SR3 secret feedback";
  const FILE_TEXT = "SR3 secret file content";
  const PARENT_TEXT = "SR3 secret parent description";

  const login = async (identifier: string): Promise<Who> => {
    const token = (
      (
        await request(app.getHttpServer())
          .post("/api/auth/login")
          .send({ identifier, password: "password123" })
          .expect(201)
      ).body as { token: string }
    ).token;
    const { sub } = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString(),
    ) as { sub: number };
    return { token, id: sub };
  };
  const call = (
    method: "get" | "post" | "patch",
    url: string,
    who: Who,
    body?: object,
  ) => {
    const req = request(app.getHttpServer())
      [method](url)
      .set("Authorization", `Bearer ${who.token}`);
    return body ? req.send(body) : req;
  };
  const newTask = async (body: object) =>
    (
      (await call("post", "/api/tasks", teacher, body).expect(201)).body as {
        task_id: number;
      }
    ).task_id;

  let taskId: number;
  let documentId: number;
  let parentId: number;
  let subtaskId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    teacher = await login("alehrerin");
    reader = await login("ffuchs");
    submitter = await login("lgruber");

    // a teacher's task with two students; B hands in, the teacher grades
    taskId = await newTask({
      title: "SR3 homework",
      deadline: "2030-01-01T10:00:00.000Z",
    });
    for (const student of [reader, submitter]) {
      await call("post", `/api/tasks/${taskId}/members`, teacher, {
        user_id: student.id,
      }).expect(201);
    }
    documentId = (
      (
        await request(app.getHttpServer())
          .post("/api/documents/upload")
          .set("Authorization", `Bearer ${submitter.token}`)
          .field("taskId", String(taskId))
          .attach("file", Buffer.from(FILE_TEXT), {
            filename: "abgabe-b.txt",
            contentType: "text/plain",
          })
          .expect(201)
      ).body as { document_id: number }
    ).document_id;
    await call("patch", `/api/documents/${documentId}/grade`, teacher, {
      grade: "4",
      feedback: FEEDBACK,
    }).expect(200);

    // a parent the reader can't see, and its subtask assigned to the reader
    parentId = await newTask({
      title: "SR3 parent",
      description: PARENT_TEXT,
      deadline: "2030-01-01T10:00:00.000Z",
    });
    subtaskId = await newTask({
      title: "SR3 subtask",
      deadline: "2030-01-01T10:00:00.000Z",
      parent_task_id: parentId,
      assigned_to: reader.id,
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it("has no route that lists a task's documents with their contents", async () => {
    await call("get", `/api/tasks/${taskId}/documents`, reader).expect(404);
  });

  it.each([
    "/api/tasks/:id",
    "/api/tasks/:id/tree",
    "/api/tasks/:id/subtasks",
    "/api/tasks/:id/members",
    "/api/tasks/:id/comments",
    "/api/tasks/:id/grade-remarks",
    "/api/tasks?includeRelations=true",
    "/api/documents?task_id=:id",
  ])(
    "a member's GET %s shows nothing of another's submission",
    async (path) => {
      const url = path.replace(":id", String(taskId));
      const res = await call("get", url, reader).expect(200);

      expect(res.text).not.toContain(FEEDBACK);
      expect(res.text).not.toContain(FILE_TEXT);
      expect(res.text).not.toContain("file_blob");
      expect(res.text).not.toContain("abgabe-b.txt");
    },
  );

  it("the submitter still sees the own grade (the data is there)", async () => {
    const res = await call(
      "get",
      `/api/documents?task_id=${taskId}`,
      submitter,
    ).expect(200);
    expect(res.text).toContain(FEEDBACK);
  });

  it("a subtask names its hidden parent by id and title only", async () => {
    await call("get", `/api/tasks/${parentId}`, reader).expect(404);

    const res = await call("get", `/api/tasks/${subtaskId}`, reader).expect(
      200,
    );
    const body = res.body as { parent_task_id: number; tasks: object };
    expect(body.parent_task_id).toBe(parentId);
    expect(body.tasks).toEqual({ task_id: parentId, title: "SR3 parent" });
    expect(res.text).not.toContain(PARENT_TEXT);
  });

  it("task reads name people without their e-mail", async () => {
    const res = await call("get", `/api/tasks/${subtaskId}`, reader).expect(
      200,
    );
    const body = res.body as {
      users_tasks_created_byTousers: object;
      users_tasks_assigned_toTousers: object;
    };
    expect(body.users_tasks_created_byTousers).toEqual({
      user_id: teacher.id,
      firstname: expect.any(String) as string,
      lastname: expect.any(String) as string,
    });
    expect(Object.keys(body.users_tasks_assigned_toTousers).sort()).toEqual([
      "firstname",
      "lastname",
      "user_id",
    ]);

    const list = await call(
      "get",
      "/api/tasks?includeRelations=true",
      reader,
    ).expect(200);
    expect(list.text).not.toMatch(/"email"/);
  });
});
