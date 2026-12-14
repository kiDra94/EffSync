import { INestApplication } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test, TestingModule } from "@nestjs/testing";
import * as bcrypt from "bcrypt";
import { authenticator } from "otplib";
import { io, Socket } from "socket.io-client";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { SessionService } from "../src/contexts/identity-access/application/session.service";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";
import { Session, sessionOf, withRefreshCookie } from "./setup/refresh-cookie";

// #174 SR6 (SECURITY_REVIEW.md Vuln 6): a live socket ends with its
// session. A password change, enabling 2FA or deleting the account ends
// all of the user's sockets, signing one session out ends that session's,
// and an access token's expiry ends the socket it opened. A token that no
// longer belongs to an active session opens none.
describe("Security: live sockets end with the session (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let url: string;
  const sockets: Socket[] = [];
  let userCount = 0;

  const http = () => request(app.getHttpServer());

  /** A fresh student, so no test touches another's sessions. */
  const newUser = async () => {
    userCount += 1;
    return (
      await prisma.users.create({
        data: {
          firstname: "Sina",
          lastname: `Socket${userCount}`,
          username: `ssocket${userCount}`,
          email: `sina.socket${userCount}@student.htl.at`,
          password_hash: await bcrypt.hash("password123", 4),
          user_roles: { create: { role_id: 2 } },
        },
      })
    ).user_id;
  };

  /** A signed-in browser: a session, its access token and its id. */
  type Browser = Session & { sessionId: string };
  const signIn = async (userId: number): Promise<Browser> => {
    // a session as a sign-in starts it, the tokens from the refresh route,
    // as the app gets them (the login allows only 3 a minute)
    const started = await app.get(SessionService).start(userId);
    const session = sessionOf(
      await withRefreshCookie(http().post("/api/auth/refresh"), started).expect(
        201,
      ),
    );
    const list = (
      await withRefreshCookie(
        http()
          .get("/api/auth/sessions")
          .set("Authorization", `Bearer ${session.token}`),
        session.refreshToken,
      ).expect(200)
    ).body as { id: string; current: boolean }[];
    const current = list.find((entry) => entry.current);
    if (!current) throw new Error("no current session");
    return { ...session, sessionId: current.id };
  };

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
  /** Resolves with the reason once the socket is disconnected, within `ms`. */
  const disconnected = (socket: Socket, ms = 5000) =>
    new Promise<string>((resolve, reject) => {
      const timer = setTimeout(
        () => reject(new Error(`still connected after ${ms} ms`)),
        ms,
      );
      socket.once("disconnect", (reason) => {
        clearTimeout(timer);
        resolve(reason);
      });
    });
  /** A socket the server accepted: its user's channel answers it. */
  const connected = async (token: string) => {
    const socket = connect(token);
    await new Promise<void>((resolve, reject) => {
      socket.once("connect", () => resolve());
      socket.once("connect_error", reject);
    });
    // the server may still refuse it after the handshake: wait for that
    const refused = await disconnected(socket, 1000).then(
      () => true,
      () => false,
    );
    if (refused) throw new Error("the server refused the socket");
    return socket;
  };
  /** The socket stays open for a while (nothing ended it). */
  const staysOpen = async (socket: Socket) => {
    await expect(disconnected(socket, 1500)).rejects.toThrow("still connected");
    expect(socket.connected).toBe(true);
  };
  const refused = async (token: string) => {
    const socket = connect(token);
    await disconnected(socket);
    expect(socket.connected).toBe(false);
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    await app.listen(0);
    url = await app.getUrl();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    for (const socket of sockets) socket.disconnect();
    await app.close();
  });

  it("disconnects every socket of the user when the password changes", async () => {
    const userId = await newUser();
    const here = await signIn(userId);
    const elsewhere = await signIn(userId);
    const sockets = [
      await connected(here.token),
      await connected(elsewhere.token),
    ];
    const ended = sockets.map((socket) => disconnected(socket));

    const changed = await http()
      .post("/api/auth/change-password")
      .set("Authorization", `Bearer ${here.token}`)
      .set("Origin", process.env.FRONTEND_URL as string)
      .send({ current_password: "password123", new_password: "neuesPasswort1" })
      .expect(201);

    expect(await Promise.all(ended)).toEqual([
      "io server disconnect",
      "io server disconnect",
    ]);
    // the old access token, still valid for HTTP, opens no new socket
    await refused(elsewhere.token);
    // the session the change started does
    await connected(sessionOf(changed).token);
  });

  it("disconnects only the socket of the session that is signed out", async () => {
    const userId = await newUser();
    const here = await signIn(userId);
    const elsewhere = await signIn(userId);
    const mine = await connected(here.token);
    const theirs = await connected(elsewhere.token);
    const ended = disconnected(theirs);

    await http()
      .delete(`/api/auth/sessions/${elsewhere.sessionId}`)
      .set("Authorization", `Bearer ${here.token}`)
      .expect(204);

    expect(await ended).toBe("io server disconnect");
    await staysOpen(mine);
    await refused(elsewhere.token);
  });

  it("disconnects the socket of a session that logs out", async () => {
    const userId = await newUser();
    const here = await signIn(userId);
    const elsewhere = await signIn(userId);
    const mine = await connected(here.token);
    const theirs = await connected(elsewhere.token);
    const ended = disconnected(theirs);

    await withRefreshCookie(
      http().post("/api/auth/logout"),
      elsewhere.refreshToken,
    ).expect(204);

    expect(await ended).toBe("io server disconnect");
    await staysOpen(mine);
    await refused(elsewhere.token);
  });

  it("disconnects every socket of the user when 2FA is turned on", async () => {
    const userId = await newUser();
    const browser = await signIn(userId);
    const socket = await connected(browser.token);
    const ended = disconnected(socket);
    const auth = { Authorization: `Bearer ${browser.token}` };
    const { secret } = (
      await http().post("/api/auth/2fa/setup").set(auth).expect(201)
    ).body as { secret: string };

    await http()
      .post("/api/auth/2fa/enable")
      .set(auth)
      .send({ code: authenticator.generate(secret) })
      .expect(204);

    expect(await ended).toBe("io server disconnect");
    await refused(browser.token);
  });

  it("disconnects every socket of a deleted account", async () => {
    const userId = await newUser();
    const browser = await signIn(userId);
    const socket = await connected(browser.token);
    const ended = disconnected(socket);
    const admin = await signIn(
      (
        await prisma.users.findUniqueOrThrow({
          where: { username: "adminadmin" },
        })
      ).user_id,
    );

    await http()
      .delete(`/api/users/${userId}`)
      .set("Authorization", `Bearer ${admin.token}`)
      .expect(200);

    expect(await ended).toBe("io server disconnect");
  });

  it("disconnects a socket when the access token it opened with expires", async () => {
    const userId = await newUser();
    const browser = await signIn(userId);
    const claims = app
      .get(JwtService)
      .decode<Record<string, unknown>>(browser.token);
    // the same token, valid for two more seconds
    const { iat: _iat, exp: _exp, ...payload } = claims;
    const shortLived = app.get(JwtService).sign(payload, { expiresIn: 2 });
    const socket = await connected(shortLived);

    expect(await disconnected(socket, 6000)).toBe("io server disconnect");
  });

  it("refuses a token without a session, as signed before this fix", async () => {
    const userId = await newUser();
    const { user_id, username } = await prisma.users.findUniqueOrThrow({
      where: { user_id: userId },
    });

    await refused(app.get(JwtService).sign({ sub: user_id, username }));
  });
});
