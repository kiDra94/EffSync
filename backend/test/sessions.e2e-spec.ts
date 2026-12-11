import { INestApplication } from "@nestjs/common";
import { createHash } from "node:crypto";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { RefreshTokenRepository } from "../src/contexts/identity-access/application/ports/refresh-token.repository";
import { SessionService } from "../src/contexts/identity-access/application/session.service";
import { SESSION_LOCK } from "../src/contexts/identity-access/infrastructure/persistence/prisma-refresh-token.repository";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";
import { Session, sessionOf, withRefreshCookie } from "./setup/refresh-cookie";
import { CHROME_WINDOWS, FIREFOX_LINUX, sessionRow } from "./setup/session-row";

// #165 (SESSIONS_GOALS.md SE1): the own active sessions with their device,
// "dieses Gerät", and signing one out (decisions D1–D4)
describe("Active sessions (e2e)", () => {
  let app: INestApplication<App>;
  let laptop: Session;
  let office: Session;
  // a session of another user (ffuchs), started without a login: the login
  // throttle allows 3 a minute
  let foreignToken: string;

  const http = () => request(app.getHttpServer());
  const login = (userAgent: string) =>
    http()
      .post("/api/auth/login")
      .set("User-Agent", userAgent)
      .send({ identifier: "alehrerin", password: "password123" })
      .expect(201);
  const refresh = (refreshToken: string, userAgent = FIREFOX_LINUX) =>
    withRefreshCookie(
      http().post("/api/auth/refresh").set("User-Agent", userAgent),
      refreshToken,
    );
  const list = (session: Session, withCookie = true) => {
    const call = http()
      .get("/api/auth/sessions")
      .set("Authorization", `Bearer ${session.token}`);
    return withCookie
      ? call.set("Cookie", `effsync_rt=${session.refreshToken}`)
      : call;
  };
  const revoke = (session: Session, id: string) =>
    http()
      .delete(`/api/auth/sessions/${id}`)
      .set("Authorization", `Bearer ${session.token}`);

  type Listed = {
    id: string;
    device: string | null;
    created_at: string;
    last_used_at: string;
    current: boolean;
  };
  const listed = async (session: Session, withCookie = true) =>
    (await list(session, withCookie).expect(200)).body as Listed[];

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    laptop = sessionOf(await login(FIREFOX_LINUX));
    office = sessionOf(await login(CHROME_WINDOWS));
    foreignToken = await app.get(SessionService).start(4, CHROME_WINDOWS);
  });

  afterAll(async () => {
    await app.close();
  });

  it("stores the device as browser and system only, never the user agent", async () => {
    const row = await sessionRow(app, laptop.refreshToken);

    expect(row.device).toBe("Firefox · Linux");
    expect(JSON.stringify(row)).not.toContain("Mozilla");
    expect(row.session_id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("lists only the own active sessions and marks the cookie's one", async () => {
    const sessions = await listed(laptop);
    const foreign = await sessionRow(app, foreignToken);
    const ids = await Promise.all(
      [laptop, office].map(
        async (s) => (await sessionRow(app, s.refreshToken)).session_id,
      ),
    );

    expect(sessions.map((s) => s.id)).toEqual(expect.arrayContaining(ids));
    expect(sessions.map((s) => s.id)).not.toContain(foreign.session_id);
    expect(sessions.every((s) => Object.keys(s).length === 5)).toBe(true);
    const mine = sessions.find((s) => s.id === ids[0]);
    expect(mine).toMatchObject({ device: "Firefox · Linux", current: true });
    expect(sessions.find((s) => s.id === ids[1])).toMatchObject({
      device: "Chrome · Windows",
      current: false,
    });
    expect(sessions.filter((s) => s.current)).toHaveLength(1);
  });

  it("marks no session without the cookie", async () => {
    expect((await listed(laptop, false)).some((s) => s.current)).toBe(false);
  });

  it("keeps the id, start and expiry through a refresh and moves the last use", async () => {
    const before = await sessionRow(app, laptop.refreshToken);

    const rotated = sessionOf(
      await refresh(laptop.refreshToken, CHROME_WINDOWS).expect(201),
    );
    const after = await sessionRow(app, rotated.refreshToken);

    expect(after.id).not.toBe(before.id);
    expect(after.session_id).toBe(before.session_id);
    expect(after.created_at).toEqual(before.created_at);
    expect(after.expires_at).toEqual(before.expires_at);
    expect(after.last_used_at.getTime()).toBeGreaterThanOrEqual(
      before.last_used_at.getTime(),
    );
    // a browser update shows up
    expect(after.device).toBe("Chrome · Windows");
    // review SE2: a request that still carries the old cookie (another tab
    // rotated it meanwhile) marks the same session
    const withOldCookie = await listed(laptop);
    expect(withOldCookie.filter((s) => s.current)).toEqual([
      expect.objectContaining({ id: after.session_id }),
    ]);
    // still one entry for the session, now marked through the new cookie
    laptop = rotated;
    const sessions = await listed(laptop);
    expect(sessions.filter((s) => s.id === after.session_id)).toEqual([
      expect.objectContaining({ current: true }),
    ]);
  });

  it("signs another session out: its cookie can't refresh, the rest stays", async () => {
    const { session_id } = await sessionRow(app, office.refreshToken);

    await revoke(laptop, session_id).expect(204);

    await refresh(office.refreshToken).expect(401);
    expect((await listed(laptop)).map((s) => s.id)).not.toContain(session_id);
    laptop = sessionOf(await refresh(laptop.refreshToken).expect(201));
    // signed out already
    await revoke(laptop, session_id).expect(404);
  });

  it("answers someone else's or an unknown session with 404 and leaves it alone", async () => {
    const foreign = await sessionRow(app, foreignToken);

    await revoke(laptop, foreign.session_id).expect(404);
    await revoke(laptop, "00000000-0000-4000-8000-000000000000").expect(404);
    await refresh(foreignToken).expect(201);
  });

  // review SE1 and SE3: a refresh rotates a session in one transaction; a
  // revoke beside it must not let the session escape. The rotation is held
  // open here as SessionService.refresh runs it: the user's session lock
  // first, then the old row revoked and the new one inserted.
  const rotatedToken = (n: number) => String(n).repeat(43);
  async function whileRotating(
    userId: number,
    rotated: string,
    revoke: (sessionId: string) => Promise<number>,
  ) {
    const prisma = app.get(PrismaService);
    const started = await app.get(SessionService).start(userId, CHROME_WINDOWS);
    const old = await sessionRow(app, started);
    let status: Promise<number> | undefined;
    await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(${SESSION_LOCK}::int, ${userId}::int)`;
      await tx.refresh_tokens.update({
        where: { id: old.id },
        data: { revoked_at: new Date() },
      });
      await tx.refresh_tokens.create({
        data: {
          user_id: userId,
          token_hash: createHash("sha256").update(rotated).digest("hex"),
          expires_at: old.expires_at,
          session_id: old.session_id,
          created_at: old.created_at,
          device: old.device,
        },
      });
      status = revoke(old.session_id);
      // the revoke waits for this transaction
      await new Promise((resolve) => setTimeout(resolve, 300));
    });
    return { status: await status! };
  }

  it("signs a session out that is rotating at the same moment", async () => {
    const token = rotatedToken(1);
    const { status } = await whileRotating(
      2,
      token,
      async (sessionId) => (await revoke(laptop, sessionId)).status,
    );

    expect(status).toBe(204);
    await refresh(token).expect(401);
  });

  it("ends every session on a password change, also one rotating at that moment", async () => {
    const token = rotatedToken(2);
    const { status } = await whileRotating(4, token, () =>
      app.get(RefreshTokenRepository).revokeAllForUser(4),
    );

    expect(status).toBeGreaterThanOrEqual(1);
    await refresh(token).expect(401);
    await refresh(foreignToken).expect(401);
  });

  it("logs a session out with a cookie another tab already rotated", async () => {
    const started = await app.get(SessionService).start(6, FIREFOX_LINUX);
    const rotated = sessionOf(await refresh(started).expect(201));

    // the old cookie, already revoked by the rotation
    await withRefreshCookie(http().post("/api/auth/logout"), started).expect(
      204,
    );

    await refresh(rotated.refreshToken).expect(401);
  });

  it("refuses an id that is no UUID with 400", async () => {
    await revoke(laptop, "1").expect(400);
  });

  it("needs the access token", async () => {
    await http()
      .get("/api/auth/sessions")
      .set("Cookie", `effsync_rt=${laptop.refreshToken}`)
      .expect(401);
    await http()
      .delete("/api/auth/sessions/00000000-0000-4000-8000-000000000000")
      .expect(401);
  });

  it("starts sessions of rows from before the migration with an id and no device", async () => {
    const prisma = app.get(PrismaService);
    const old = await prisma.refresh_tokens.create({
      data: {
        user_id: 2,
        token_hash: "a".repeat(64),
        expires_at: new Date(Date.now() + 60_000),
      },
    });

    const sessions = await listed(laptop);

    expect(sessions).toContainEqual(
      expect.objectContaining({ id: old.session_id, device: null }),
    );
  });
});
