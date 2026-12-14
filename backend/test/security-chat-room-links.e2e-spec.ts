import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

// #174 SR2 (SECURITY_REVIEW.md Vuln 1): renaming one's own room can't link
// it to a task, a class or a direct chat, so nobody takes those chats over.
describe("Security: chat room links can't be changed (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let teacher: { token: string; id: number };
  let attacker: { token: string; id: number };
  let other: { token: string; id: number };

  const login = async (identifier: string) => {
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
    who: { token: string },
    body?: object,
  ) => {
    const req = request(app.getHttpServer())
      [method](url)
      .set("Authorization", `Bearer ${who.token}`);
    return body ? req.send(body) : req;
  };
  const roomRow = (room_id: number) =>
    prisma.chat_rooms.findUniqueOrThrow({
      where: { room_id },
      select: {
        name: true,
        task_id: true,
        class_id: true,
        is_private: true,
        direct_chat_hash: true,
      },
    });

  let taskId: number;
  let roomId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    prisma = app.get(PrismaService);
    teacher = await login("alehrerin");
    attacker = await login("ffuchs");
    other = await login("lgruber");

    // a teacher's task the attacker can't see
    taskId = (
      (
        await call("post", "/api/tasks", teacher, {
          title: "SR2 teacher task",
          deadline: "2030-01-01T10:00:00.000Z",
        }).expect(201)
      ).body as { task_id: number }
    ).task_id;
    await call("get", `/api/tasks/${taskId}`, attacker).expect(404);

    roomId = (
      (
        await call("post", "/api/chat-rooms", attacker, {
          name: "innocent",
        }).expect(201)
      ).body as { room_id: number }
    ).room_id;
  });

  afterAll(async () => {
    await app.close();
  });

  it.each([
    ["a task", () => ({ task_id: taskId, is_private: false })],
    ["a class", () => ({ class_id: 1, is_private: false })],
    ["the privacy flag", () => ({ is_private: false })],
    [
      "a direct chat",
      () => ({
        direct_chat_hash: `direct_${Math.min(teacher.id, other.id)}_${Math.max(teacher.id, other.id)}`,
      }),
    ],
  ])("refuses a PATCH that links the room to %s", async (_what, body) => {
    const before = await roomRow(roomId);

    await call("patch", `/api/chat-rooms/${roomId}`, attacker, body()).expect(
      400,
    );

    expect(await roomRow(roomId)).toEqual(before);
  });

  it("a teacher opening the task chat and a direct chat doesn't land in the attacker's room", async () => {
    const taskRoom = (
      (
        await call("post", `/api/chat-rooms/task/${taskId}`, teacher).expect(
          201,
        )
      ).body as { room_id: number }
    ).room_id;
    expect(taskRoom).not.toBe(roomId);

    const direct = (
      (
        await call("post", "/api/chat-rooms/direct", teacher, {
          user_id: other.id,
        }).expect(201)
      ).body as { room_id: number }
    ).room_id;
    expect(direct).not.toBe(roomId);

    // a message there stays out of the attacker's reach
    await call("post", `/api/chat-rooms/${direct}/messages`, teacher, {
      message: "SR2 private",
    }).expect(201);
    const read = await call(
      "get",
      `/api/chat-rooms/${direct}/messages`,
      attacker,
    );
    expect(read.status).toBe(403);
    expect(read.text).not.toContain("SR2 private");
  });

  it("still renames the room", async () => {
    await call("patch", `/api/chat-rooms/${roomId}`, attacker, {
      name: "renamed",
    }).expect(200);

    expect(await roomRow(roomId)).toMatchObject({
      name: "renamed",
      task_id: null,
      class_id: null,
      direct_chat_hash: null,
    });
  });
});
