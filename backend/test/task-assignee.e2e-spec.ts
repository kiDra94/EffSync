import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { createTestApp } from "./setup/create-test-app";

// #179 (finding 7, D2): the task form sets, changes and clears the assignee;
// only the task's owner may (#174 SR5), not a member
describe("The task's assignee (e2e)", () => {
  let app: INestApplication<App>;
  type Who = { token: string; id: number };
  let teacher: Who;
  let felix: Who;
  let laura: Who;
  const DEADLINE = new Date(Date.now() + 7 * 86_400_000).toISOString();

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
  type Task = {
    task_id: number;
    assigned_to: number | null;
    users_tasks_assigned_toTousers: { user_id: number } | null;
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
  const read = async (taskId: number) =>
    (await call("get", `/api/tasks/${taskId}`, teacher).expect(200))
      .body as Task;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    teacher = await login("alehrerin");
    felix = await login("ffuchs");
    laura = await login("lgruber");
  });

  afterAll(async () => {
    await app.close();
  });

  it("is set on creation, changed and cleared by the creator", async () => {
    const created = (
      await call("post", "/api/tasks", teacher, {
        title: "F7 Zuweisung",
        deadline: DEADLINE,
        assigned_to: felix.id,
      }).expect(201)
    ).body as Task;
    // the id, not the name: users-me renames Felix
    expect(
      (await read(created.task_id)).users_tasks_assigned_toTousers,
    ).toEqual(expect.objectContaining({ user_id: felix.id }));

    await call("patch", `/api/tasks/${created.task_id}`, teacher, {
      assigned_to: laura.id,
    }).expect(200);
    expect((await read(created.task_id)).assigned_to).toBe(laura.id);

    await call("patch", `/api/tasks/${created.task_id}`, teacher, {
      assigned_to: null,
    }).expect(200);
    expect((await read(created.task_id)).assigned_to).toBeNull();
  });

  it("can't be changed by a member", async () => {
    const created = (
      await call("post", "/api/tasks", teacher, {
        title: "F7 Mitglied",
        deadline: DEADLINE,
      }).expect(201)
    ).body as Task;
    await call("post", `/api/tasks/${created.task_id}/members`, teacher, {
      user_id: laura.id,
    }).expect(201);

    await call("patch", `/api/tasks/${created.task_id}`, laura, {
      assigned_to: laura.id,
    }).expect(403);
    expect((await read(created.task_id)).assigned_to).toBeNull();
  });
});
