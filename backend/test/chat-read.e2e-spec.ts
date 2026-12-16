import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { io, Socket } from "socket.io-client";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

// #160 RT1: read markers and unread counts (READ_TRACKING_GOALS.md P1–P5).
// The rooms are made here, between Peter (3), David (6) and Sarah (7), whom
// the other chat specs leave alone; they are deleted afterwards.
const PETER = { username: "pschmidt", id: 3 };
const DAVID = { username: "dwolf", id: 6 };
const SARAH = { username: "sschwaiger", id: 7 };
const OLD_NOTIFICATIONS = join(
  __dirname,
  "../prisma/migrations/20261210120000_read_old_chat_notifications/migration.sql",
);
const MIGRATION = join(
  __dirname,
  "../prisma/migrations/20261210100000_chat_read_marker/migration.sql",
);

type Member = { user_id: number; last_read_message_id?: number | null };
type Room = {
  room_id: number;
  unread_count: number;
  chat_room_users: Member[];
};

describe("Chat read markers (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let url: string;
  let peter: string;
  let david: string;
  let sarah: string;
  const created: number[] = [];
  const sockets: Socket[] = [];

  const as = (token: string) => ({ Authorization: `Bearer ${token}` });
  const server = () => request(app.getHttpServer());

  async function login(username: string): Promise<string> {
    const response = await server()
      .post("/api/auth/login")
      .send({ identifier: username, password: "password123" })
      .expect(201);
    return (response.body as { token: string }).token;
  }

  async function group(name: string, memberIds: number[]) {
    const room = (
      await server()
        .post("/api/chat-rooms")
        .set(as(peter))
        .send({ name })
        .expect(201)
    ).body as { room_id: number };
    created.push(room.room_id);
    for (const userId of memberIds) {
      await server()
        .post(`/api/chat-rooms/${room.room_id}/members`)
        .set(as(peter))
        .send({ userId })
        .expect(201);
    }
    return room.room_id;
  }

  async function send(token: string, roomId: number, message: string) {
    const response = await server()
      .post(`/api/chat-rooms/${roomId}/messages`)
      .set(as(token))
      .send({ message })
      .expect(201);
    return (response.body as { message_id: number }).message_id;
  }

  async function roomOf(token: string, roomId: number) {
    const rooms = (
      await server().get("/api/chat-rooms").set(as(token)).expect(200)
    ).body as Room[];
    return rooms.find((room) => room.room_id === roomId);
  }

  const read = (token: string, roomId: number) =>
    server().post(`/api/chat-rooms/${roomId}/read`).set(as(token));

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    await app.listen(0);
    url = await app.getUrl();
    prisma = app.get(PrismaService);
    peter = await login(PETER.username);
    david = await login(DAVID.username);
    sarah = await login(SARAH.username);
  });

  afterAll(async () => {
    for (const socket of sockets) socket.disconnect();
    if (created.length) {
      const where = { room_id: { in: created } };
      await prisma.chat_messages.deleteMany({ where });
      await prisma.chat_room_users.deleteMany({ where });
      await prisma.chat_rooms.deleteMany({ where });
    }
    await app.close();
  });

  it("counts others' messages since joining, never the own ones", async () => {
    const roomId = await group("Lesetest Zählen", [DAVID.id]);
    await send(david, roomId, "eins");
    await send(david, roomId, "zwei");
    await send(peter, roomId, "drei");

    expect((await roomOf(peter, roomId))?.unread_count).toBe(2);
    expect((await roomOf(david, roomId))?.unread_count).toBe(1);
  });

  it("marks the room read up to its newest message and counts what comes after", async () => {
    const roomId = await group("Lesetest Lesen", [DAVID.id]);
    await send(david, roomId, "eins");
    const newest = await send(david, roomId, "zwei");

    const response = await read(peter, roomId).expect(201);
    expect(response.body).toEqual({
      room_id: roomId,
      last_read_message_id: newest,
    });
    expect((await roomOf(peter, roomId))?.unread_count).toBe(0);

    await send(david, roomId, "drei");
    expect((await roomOf(peter, roomId))?.unread_count).toBe(1);
  });

  // RT1 review: only as far as the client has shown the room
  it("marks the room read up to the message the client names, at most the newest", async () => {
    const roomId = await group("Lesetest Bis", [DAVID.id]);
    const first = await send(david, roomId, "eins");
    const newest = await send(david, roomId, "zwei");

    await read(peter, roomId).send({ message_id: first }).expect(201);
    expect((await roomOf(peter, roomId))?.unread_count).toBe(1);

    const capped = await read(peter, roomId)
      .send({ message_id: newest + 1000 })
      .expect(201);
    expect(capped.body).toEqual({
      room_id: roomId,
      last_read_message_id: newest,
    });
    await read(peter, roomId).send({ message_id: 0 }).expect(400);
  });

  // RT3 review: LEAST skips NULL, so an empty room took the client's id
  it("keeps no marker in an empty room, whatever id the client names", async () => {
    const roomId = await group("Lesetest Leer", [DAVID.id]);

    const empty = await read(peter, roomId)
      .send({ message_id: 999999 })
      .expect(201);
    expect(empty.body).toEqual({ room_id: roomId, last_read_message_id: null });

    await send(david, roomId, "die erste");
    expect((await roomOf(peter, roomId))?.unread_count).toBe(1);
  });

  it("never moves the marker backwards when the newest message is deleted", async () => {
    const roomId = await group("Lesetest Rückwärts", [DAVID.id]);
    await send(david, roomId, "eins");
    const newest = await send(david, roomId, "zwei");
    await read(peter, roomId).expect(201);

    await server()
      .delete(`/api/chat-rooms/messages/${newest}`)
      .set(as(david))
      .expect(200);

    const again = await read(peter, roomId).expect(201);
    expect(again.body).toEqual({
      room_id: roomId,
      last_read_message_id: newest,
    });
  });

  it("refuses an unknown room (404), a non-member (403) and a bad id (400)", async () => {
    const roomId = await group("Lesetest Zugriff", [DAVID.id]);

    await read(peter, 999999).expect(404);
    await read(sarah, roomId).expect(403);
    await read(peter, Number.NaN).expect(400);
  });

  it("starts a rejoined member without a marker, from the new joining", async () => {
    const roomId = await group("Lesetest Wiederkommen", [DAVID.id]);
    await send(peter, roomId, "vorher");
    await read(david, roomId).expect(201);

    await server()
      .delete(`/api/chat-rooms/${roomId}/members/${DAVID.id}`)
      .set(as(david))
      .expect(200);
    await send(peter, roomId, "während David weg ist");
    await server()
      .post(`/api/chat-rooms/${roomId}/members`)
      .set(as(peter))
      .send({ userId: DAVID.id })
      .expect(201);

    expect((await roomOf(david, roomId))?.unread_count).toBe(0);
    await send(peter, roomId, "nachher");
    expect((await roomOf(david, roomId))?.unread_count).toBe(1);
  });

  // #160 (manual check): the bell and the sidebar count chat notifications
  it("reads the room's chat notifications up to the marker", async () => {
    const roomId = await group("Lesetest Benachrichtigungen", [DAVID.id]);
    const first = await send(david, roomId, "Benachrichtigung eins");
    await send(david, roomId, "Benachrichtigung zwei");

    const unreadChat = async () => {
      const page = (
        await server()
          .get("/api/notifications?is_read=false&limit=100")
          .set(as(peter))
          .expect(200)
      ).body as {
        data: { chat_room_id: number | null; chat_message_id: number | null }[];
      };
      return page.data.filter((n) => n.chat_room_id === roomId);
    };
    const before = await unreadChat();
    expect(before).toHaveLength(2);
    expect(before.map((n) => n.chat_message_id)).toContain(first);

    await read(peter, roomId).send({ message_id: first }).expect(201);
    expect(await unreadChat()).toHaveLength(1);

    await read(peter, roomId).expect(201);
    expect(await unreadChat()).toHaveLength(0);
    // the sender's own message notified only the others
    const sender = (
      await server()
        .get("/api/notifications?is_read=false&limit=100")
        .set(as(david))
        .expect(200)
    ).body as { data: { chat_room_id: number | null }[] };
    expect(sender.data.filter((n) => n.chat_room_id === roomId)).toHaveLength(
      0,
    );
  });

  // review: a room the user left can't be opened to read them any more
  it("reads a room's chat notifications when the user leaves it", async () => {
    const roomId = await group("Lesetest Verlassen", [DAVID.id]);
    await send(peter, roomId, "bevor David geht");
    const unreadChatOf = async (token: string) =>
      (
        (
          await server()
            .get("/api/notifications?is_read=false&limit=100")
            .set(as(token))
            .expect(200)
        ).body as { data: { chat_room_id: number | null }[] }
      ).data.filter((n) => n.chat_room_id === roomId);
    expect(await unreadChatOf(david)).toHaveLength(1);

    await server()
      .delete(`/api/chat-rooms/${roomId}/members/${DAVID.id}`)
      .set(as(david))
      .expect(200);

    expect(await unreadChatOf(david)).toHaveLength(0);
  });

  // review: chat notifications from before the room reference start as read.
  // The SQL reads every such notification in the test database, which is safe:
  // no other suite checks whether one is read (maxWorkers: 1)
  it("migration: older chat notifications without a room start as read", async () => {
    const [old, other, linked] = await Promise.all([
      prisma.notifications.create({
        data: { user_id: PETER.id, type: "chat_message", text: "alt" },
      }),
      prisma.notifications.create({
        data: { user_id: PETER.id, type: "task_deadline", text: "Frist" },
      }),
      prisma.notifications.create({
        data: {
          user_id: PETER.id,
          type: "chat_message",
          text: "neu",
          chat_room_id: 999999,
          chat_message_id: 1,
        },
      }),
    ]);

    await prisma.$executeRawUnsafe(readFileSync(OLD_NOTIFICATIONS, "utf8"));

    const isRead = async (id: number) =>
      (
        await prisma.notifications.findUniqueOrThrow({
          where: { notification_id: id },
        })
      ).is_read;
    expect(await isRead(old.notification_id)).toBe(true);
    expect(await isRead(other.notification_id)).toBe(false);
    expect(await isRead(linked.notification_id)).toBe(false);
    await prisma.notifications.deleteMany({
      where: {
        notification_id: {
          in: [
            old.notification_id,
            other.notification_id,
            linked.notification_id,
          ],
        },
      },
    });
  });

  // P3: receipts in direct chats only, also in what the API sends
  it("sends the members' markers in a direct chat and none in a group", async () => {
    const groupId = await group("Lesetest Gruppe", [DAVID.id]);
    const direct = (
      await server()
        .post("/api/chat-rooms/direct")
        .set(as(peter))
        .send({ user_id: DAVID.id })
        .expect(201)
    ).body as { room_id: number };
    created.push(direct.room_id);
    const newest = await send(peter, direct.room_id, "hallo David");
    await read(david, direct.room_id).expect(201);

    const dm = await roomOf(peter, direct.room_id);
    expect(
      dm?.chat_room_users.find((m) => m.user_id === DAVID.id)
        ?.last_read_message_id,
    ).toBe(newest);
    for (const m of (await roomOf(peter, groupId))?.chat_room_users ?? []) {
      expect(m).not.toHaveProperty("last_read_message_id");
    }
  });

  it("tells the direct chat's sockets when the other person has read", async () => {
    const direct = (
      await server()
        .post("/api/chat-rooms/direct")
        .set(as(peter))
        .send({ user_id: SARAH.id })
        .expect(201)
    ).body as { room_id: number };
    created.push(direct.room_id);

    const socket = io(url, {
      auth: { token: peter },
      transports: ["websocket"],
      forceNew: true,
      reconnection: false,
    });
    sockets.push(socket);
    const heard = new Promise<unknown>((resolve, reject) => {
      const timer = setTimeout(
        () => reject(new Error("no room:read within 5 s")),
        5000,
      );
      socket.on("room:read", (data: unknown) => {
        clearTimeout(timer);
        resolve(data);
      });
    });
    // the server puts a socket into its rooms' channels after the token
    // check, which runs after the client's "connect": read until it arrives.
    // A read that moves nothing sends nothing (RT1 review), so each attempt
    // reads a new message
    await new Promise<void>((resolve) => socket.on("connect", () => resolve()));
    const sent: number[] = [];
    let answer: unknown;
    for (let attempt = 0; attempt < 20 && answer === undefined; attempt++) {
      sent.push(await send(peter, direct.room_id, `hallo Sarah ${attempt}`));
      await read(sarah, direct.room_id).expect(201);
      answer = await Promise.race([
        heard,
        new Promise((resolve) => setTimeout(() => resolve(undefined), 250)),
      ]);
    }
    const { messageId, ...rest } = answer as {
      roomId: number;
      userId: number;
      messageId: number;
    };
    expect(rest).toEqual({ roomId: direct.room_id, userId: SARAH.id });
    expect(sent).toContain(messageId);
  });

  // P2: the deploy starts every active membership as read. The SQL fills
  // every active membership without a marker in the test database, which is
  // safe: no other suite checks markers, and the suites run one at a time
  // (maxWorkers: 1 in jest-e2e.json)
  it("migration: active memberships start at their room's newest message", async () => {
    const roomId = await group("Lesetest Migration", [DAVID.id, SARAH.id]);
    const newest = await send(david, roomId, "alt");
    await server()
      .delete(`/api/chat-rooms/${roomId}/members/${SARAH.id}`)
      .set(as(sarah))
      .expect(200);
    await prisma.chat_room_users.updateMany({
      where: { room_id: roomId },
      data: { last_read_message_id: null },
    });

    for (const statement of readFileSync(MIGRATION, "utf8").split(";")) {
      if (statement.replace(/--.*$/gm, "").trim()) {
        await prisma.$executeRawUnsafe(statement);
      }
    }

    const rows = await prisma.chat_room_users.findMany({
      where: { room_id: roomId },
      select: { user_id: true, left_at: true, last_read_message_id: true },
    });
    for (const row of rows) {
      expect(row.last_read_message_id).toBe(row.left_at ? null : newest);
    }
    expect((await roomOf(peter, roomId))?.unread_count).toBe(0);
  });
});
