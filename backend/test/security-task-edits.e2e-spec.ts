import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { SessionService } from "../src/contexts/identity-access/application/session.service";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

// #174 SR5 (SECURITY_REVIEW.md Vuln 5, decision S1): who may change which
// fields of a task. The creator and Admin/Superuser change everything,
// members with W everything but the deadline, the assignee and the parent;
// the assignee and members without W only the status and the progress. Any
// other field refuses the whole change.
describe("Security: who may change a task (e2e)", () => {
  let app: INestApplication<App>;
  type Who = { token: string; id: number };
  let creator: Who; // teacher alehrerin
  let otherTeacher: Who; // pschmidt, a member with READ
  let admin: Who; // the Superuser
  let reader: Who; // ffuchs, a member with READ
  let writer: Who; // lgruber, a member with READ+WRITE
  let assignee: Who; // dwolf

  const DEADLINE = "2030-01-01T10:00:00.000Z";
  const READ = 4;
  const READ_WRITE = 6;

  // seven people: sessions from the SessionService, past the login's limit of 3
  const login = async (username: string): Promise<Who> => {
    const { user_id: id } = await app
      .get(PrismaService)
      .users.findUniqueOrThrow({ where: { username } });
    return {
      token: (await app.get(SessionService).signIn(id)).access.token,
      id,
    };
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
  const patch = (taskId: number, who: Who, body: object) =>
    call("patch", `/api/tasks/${taskId}`, who, body);
  type TaskRow = {
    title: string;
    description: string | null;
    deadline: string;
    status: string;
    progress: number;
    priority_id: number;
    assigned_to: number | null;
    parent_task_id: number | null;
  };
  const read = async (taskId: number) =>
    (await call("get", `/api/tasks/${taskId}`, creator).expect(200))
      .body as TaskRow;

  let readersTask: number;
  let writersTask: number;

  /** A fresh task of the teacher's, with every kind of participant. */
  const newTask = async () => {
    const taskId = (
      (
        await call("post", "/api/tasks", creator, {
          title: "SR5 task",
          description: "SR5 description",
          deadline: DEADLINE,
          assigned_to: assignee.id,
        }).expect(201)
      ).body as { task_id: number }
    ).task_id;
    for (const [member, flags] of [
      [reader, READ],
      [otherTeacher, READ],
      [writer, READ_WRITE],
    ] as const) {
      await call("post", `/api/tasks/${taskId}/members`, creator, {
        user_id: member.id,
      }).expect(201);
      await call(
        "patch",
        `/api/tasks/${taskId}/members/${member.id}`,
        creator,
        { flags },
      ).expect(200);
    }
    return taskId;
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    creator = await login("alehrerin");
    otherTeacher = await login("pschmidt");
    admin = await login("adminadmin");
    reader = await login("ffuchs");
    writer = await login("lgruber");
    assignee = await login("dwolf");

    const ownTask = async (who: Who) =>
      (
        (
          await call("post", "/api/tasks", who, {
            title: `SR5 own task of ${who.id}`,
            deadline: DEADLINE,
          }).expect(201)
        ).body as { task_id: number }
      ).task_id;
    readersTask = await ownTask(reader);
    writersTask = await ownTask(writer);
  });

  afterAll(async () => {
    await app.close();
  });

  describe("status and progress only: a member without W and the assignee", () => {
    it.each([
      ["a member with READ", () => reader],
      ["a teacher who is a member with READ", () => otherTeacher],
      ["the assignee", () => assignee],
    ])("%s may move the task along", async (_name, who) => {
      const taskId = await newTask();

      await patch(taskId, who(), {
        status: "IN_PROGRESS",
        progress: 40,
      }).expect(200);

      const task = await read(taskId);
      expect(task.status).toBe("IN_PROGRESS");
      expect(task.progress).toBe(40);
    });

    it.each([
      ["a member with READ", () => reader],
      ["a teacher who is a member with READ", () => otherTeacher],
      ["the assignee", () => assignee],
    ])("%s changes nothing else", async (_name, who) => {
      const taskId = await newTask();
      const before = await read(taskId);
      const refused: object[] = [
        { title: "changed by a reader" },
        { description: "changed by a reader" },
        { priority_id: 3 },
        { deadline: "2031-06-30T10:00:00.000Z" },
        // the assignee itself sends someone else: a change for all three
        { assigned_to: writer.id },
      ];
      for (const body of refused) {
        await patch(taskId, who(), body).expect(403);
      }

      expect(await read(taskId)).toEqual(before);
      expect(before).toMatchObject({
        title: "SR5 task",
        deadline: DEADLINE,
        assigned_to: assignee.id,
      });
      expect(before.priority_id).not.toBe(3);
    });

    it("refuses the whole change when one field isn't allowed", async () => {
      const taskId = await newTask();

      await patch(taskId, reader, {
        status: "IN_PROGRESS",
        title: "changed by a reader",
      }).expect(403);

      const task = await read(taskId);
      expect(task.status).toBe("TODO");
      expect(task.title).toBe("SR5 task");
    });

    // the exploit of the review: under one's own task the reader had RWX
    it("a member with READ can't move the task under a task of their own", async () => {
      const taskId = await newTask();

      await patch(taskId, reader, { parent_task_id: readersTask }).expect(403);

      expect((await read(taskId)).parent_task_id).toBeNull();
      const rights = (
        await call(
          "get",
          `/api/tasks/${taskId}/members/check-permission`,
          reader,
        ).expect(200)
      ).body as { permission_flags: number };
      expect(rights.permission_flags).toBe(READ);
      // and with READ the classmate's rights stay as they are
      await call("patch", `/api/tasks/${taskId}/members/${writer.id}`, reader, {
        flags: 0,
      }).expect(403);
    });
  });

  describe("a member with W", () => {
    it("changes the title, the description, the priority and the status", async () => {
      const taskId = await newTask();

      await patch(taskId, writer, {
        title: "changed by a writer",
        description: "new description",
        priority_id: 3,
        status: "IN_PROGRESS",
        progress: 20,
      }).expect(200);

      const task = await read(taskId);
      expect(task).toMatchObject({
        title: "changed by a writer",
        description: "new description",
        priority_id: 3,
        status: "IN_PROGRESS",
        progress: 20,
      });
    });

    it.each([
      ["the deadline", () => ({ deadline: "2031-06-30T10:00:00.000Z" })],
      ["the assignee", () => ({ assigned_to: reader.id })],
    ])("may not change %s", async (_name, body) => {
      const taskId = await newTask();

      await patch(taskId, writer, body()).expect(403);

      const task = await read(taskId);
      expect(task.deadline).toBe(DEADLINE);
      expect(task.assigned_to).toBe(assignee.id);
    });

    it("may not move the task, not even under a task of their own", async () => {
      const taskId = await newTask();

      await patch(taskId, writer, { parent_task_id: writersTask }).expect(403);

      expect((await read(taskId)).parent_task_id).toBeNull();
    });

    // the task form sends the whole task: an unchanged deadline is no change
    it("may send the deadline and the assignee unchanged, as the form does", async () => {
      const taskId = await newTask();

      await patch(taskId, writer, {
        title: "saved from the form",
        deadline: DEADLINE,
        assigned_to: assignee.id,
      }).expect(200);

      expect((await read(taskId)).title).toBe("saved from the form");
    });
  });

  describe("everything: the creator and the Superuser", () => {
    it.each([
      ["the creator", () => creator],
      ["the Superuser", () => admin],
    ])("%s changes every field", async (_name, who) => {
      const taskId = await newTask();
      // a parent of their own: moving into a project needs its membership (T41)
      const parentId = (
        (
          await call("post", "/api/tasks", who(), {
            title: "SR5 parent",
            deadline: DEADLINE,
          }).expect(201)
        ).body as { task_id: number }
      ).task_id;

      await patch(taskId, who(), {
        title: "changed by the owner",
        deadline: "2031-06-30T10:00:00.000Z",
        assigned_to: reader.id,
        parent_task_id: parentId,
      }).expect(200);

      const task = await read(taskId);
      expect(task).toMatchObject({
        title: "changed by the owner",
        deadline: "2031-06-30T10:00:00.000Z",
        assigned_to: reader.id,
        parent_task_id: parentId,
      });
    });
  });

  // the board asks before it offers the form: the same rule as PATCH
  it("can-edit says who may change the task's details", async () => {
    const taskId = await newTask();
    const canEdit = async (who: Who) =>
      JSON.parse(
        (await call("get", `/api/tasks/${taskId}/can-edit`, who).expect(200))
          .text,
      ) as boolean;

    expect(await canEdit(creator)).toBe(true);
    expect(await canEdit(admin)).toBe(true);
    expect(await canEdit(writer)).toBe(true);
    expect(await canEdit(reader)).toBe(false);
    expect(await canEdit(otherTeacher)).toBe(false);
    expect(await canEdit(assignee)).toBe(false);
  });
});
