import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { io, Socket } from "socket.io-client";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { createTestApp } from "./setup/create-test-app";

// #147 FE12 (decisions K10, K12) against the test seed: room 1 is Anna's
// direct chat with Felix, room 2 the class chat with Felix and Laura.
// K10: GET /chat-rooms names each room's newest message. K12: a document sent
// in a room (file_path "document:<id>") is readable by its active members;
// the sender must be able to read it, and the socket takes file_path too.
const DIRECT_CHAT = 1;
const CLASS_CHAT = 2;

describe("Chat attachments and last messages (e2e)", () => {
  let app: INestApplication<App>;
  let url: string;
  let felix: string;
  let laura: string;
  const sockets: Socket[] = [];
  const as = (token: string) => ({ Authorization: `Bearer ${token}` });

  const login = async (identifier: string) =>
    (
      (
        await request(app.getHttpServer())
          .post("/api/auth/login")
          .send({ identifier, password: "password123" })
          .expect(201)
      ).body as { token: string }
    ).token;
  const upload = async (token: string, name: string) =>
    (
      (
        await request(app.getHttpServer())
          .post("/api/documents/upload")
          .set(as(token))
          .attach("file", Buffer.from("%PDF-1.4 Schaltplan"), name)
          .expect(201)
      ).body as { document_id: number }
    ).document_id;
  const send = (token: string, roomId: number, body: object) =>
    request(app.getHttpServer())
      .post(`/api/chat-rooms/${roomId}/messages`)
      .set(as(token))
      .send(body);
  const readDocument = (token: string, id: number) =>
    request(app.getHttpServer()).get(`/api/documents/${id}`).set(as(token));

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    await app.listen(0);
    url = await app.getUrl();
    felix = await login("ffuchs");
    laura = await login("lgruber");
  });

  afterAll(async () => {
    for (const socket of sockets) socket.disconnect();
    await app.close();
  });

  it("names each room's newest message in the room list (K10)", async () => {
    await send(felix, CLASS_CHAT, { message: "Neueste Nachricht" }).expect(201);

    const rooms = (
      await request(app.getHttpServer())
        .get("/api/chat-rooms")
        .set(as(felix))
        .expect(200)
    ).body as {
      room_id: number;
      chat_messages: {
        message: string;
        created_at: string;
        users: { firstname: string };
      }[];
    }[];
    const classChat = rooms.find((room) => room.room_id === CLASS_CHAT);
    expect(classChat?.chat_messages).toHaveLength(1);
    expect(classChat?.chat_messages[0].message).toBe("Neueste Nachricht");
    expect(typeof classChat?.chat_messages[0].users.firstname).toBe("string");
  });

  it("lets the room's members read a document sent in it, nobody else (K12)", async () => {
    const plan = await upload(felix, "schaltplan.pdf");
    await readDocument(laura, plan).expect(403);

    // a room Laura isn't in doesn't open it to her
    const direct = await send(felix, DIRECT_CHAT, {
      message: "Plan",
      file_path: `document:${plan}`,
    }).expect(201);
    expect((direct.body as { file_path: string }).file_path).toBe(
      `document:${plan}`,
    );
    await readDocument(laura, plan).expect(403);

    await send(felix, CLASS_CHAT, {
      message: "Plan für alle",
      file_path: `document:${plan}`,
    }).expect(201);
    const view = (await readDocument(laura, plan).expect(200)).body as Record<
      string,
      unknown
    >;
    await request(app.getHttpServer())
      .get(`/api/documents/${plan}/download`)
      .set(as(laura))
      .expect(200);
    // FE12 review: through a room only the card's data, no grade, feedback or tasks
    expect(view.name).toBe("schaltplan.pdf");
    expect(Object.keys(view).sort()).toEqual([
      "created_at",
      "document_id",
      "file_size",
      "mime_type",
      "name",
    ]);

    // FE12 review: the room's grant isn't passed on to another room
    const own = (
      await request(app.getHttpServer())
        .post("/api/chat-rooms")
        .set(as(laura))
        .send({ name: "Lauras Gruppe" })
        .expect(201)
    ).body as { room_id: number };
    await send(laura, own.room_id, {
      message: "weiter",
      file_path: `document:${plan}`,
    }).expect(403);
  });

  it("refuses a document the sender can't read and any other file_path", async () => {
    const lauras = await upload(laura, "notizen.pdf");
    await send(felix, CLASS_CHAT, {
      message: "fremd",
      file_path: `document:${lauras}`,
    }).expect(403);
    await send(felix, CLASS_CHAT, {
      message: "Pfad",
      file_path: "/etc/passwd",
    }).expect(400);
    await readDocument(felix, lauras).expect(403);
  });

  it("delivers an attachment sent over the socket live (K12)", async () => {
    const plan = await upload(felix, "messwerte.pdf");
    const connect = (token: string) => {
      const socket = io(url, {
        auth: { token },
        transports: ["websocket"],
        forceNew: true,
        reconnection: false,
      });
      sockets.push(socket);
      return socket;
    };
    const next = <T>(
      socket: Socket,
      event: string,
      matches: (data: T) => boolean = () => true,
    ) =>
      new Promise<T>((resolve, reject) => {
        const timer = setTimeout(
          () => reject(new Error(`no ${event} within 5 s`)),
          5000,
        );
        const listener = (data: T) => {
          if (!matches(data)) return;
          clearTimeout(timer);
          socket.off(event, listener);
          resolve(data);
        };
        socket.on(event, listener);
      });
    const join = async (socket: Socket) => {
      for (let attempt = 0; attempt < 20; attempt++) {
        const joined = next(socket, "room:user-joined").then(
          () => true,
          () => false,
        );
        socket.emit("join:room", CLASS_CHAT);
        if (await joined) return;
      }
      throw new Error("could not join");
    };
    const sender = connect(felix);
    const reader = connect(laura);
    await join(sender);
    await join(reader);

    const arrived = next<{ message: string; file_path: string }>(
      reader,
      "chat:new",
      (data) => data.message === "Messwerte",
    );
    // FE12 review: the sender hears whether the server took the message
    const ack: unknown = await sender.timeout(5000).emitWithAck("chat:send", {
      roomId: CLASS_CHAT,
      message: "Messwerte",
      file_path: `document:${plan}`,
    });
    expect(ack).toMatchObject({ ok: true });
    expect((await arrived).file_path).toBe(`document:${plan}`);
    await readDocument(laura, plan).expect(200);

    const refused: unknown = await sender
      .timeout(5000)
      .emitWithAck("chat:send", {
        roomId: CLASS_CHAT,
        message: "Pfad",
        file_path: "/etc/passwd",
      });
    expect(refused).toMatchObject({ ok: false });
  });
});
