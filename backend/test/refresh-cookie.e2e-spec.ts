import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { createTestApp } from "./setup/create-test-app";
import {
  refreshCookieHeader,
  refreshCookieValue,
} from "./setup/refresh-cookie";

// #149 CK1 (decisions C1, C2): the refresh token in an httpOnly cookie, read
// by /auth/refresh and /auth/logout only from FRONTEND_URL (T51, T123, T13).
// Three logins per app instance: the login throttle allows 3 per minute.

describe("Refresh token cookie (e2e)", () => {
  let app: INestApplication<App>;
  const origin = () => process.env.FRONTEND_URL as string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
  });

  afterAll(async () => {
    await app.close();
  });

  const login = () =>
    request(app.getHttpServer())
      .post("/api/auth/login")
      .send({ identifier: "alehrerin", password: "password123" })
      .expect(201);
  const withCookie = (path: string, cookie: string, from = origin()) => {
    const call = request(app.getHttpServer())
      .post(path)
      .set("Cookie", `effsync_rt=${cookie}`);
    return from ? call.set("Origin", from) : call;
  };

  it("sets the cookie on login with the flags of decision C1", async () => {
    const response = await login();

    const header = refreshCookieHeader(response);
    expect(header).toBeDefined();
    const attributes = header!.split(";").map((part) => part.trim());
    expect(attributes).toEqual(
      expect.arrayContaining([
        "Path=/api/auth",
        "Max-Age=604800",
        "HttpOnly",
        "SameSite=Strict",
      ]),
    );
    // Secure only in production (refresh-cookie.spec.ts), no Domain (P1)
    expect(attributes).not.toContain("Secure");
    expect(header).not.toMatch(/Domain=/i);
    expect(refreshCookieValue(response)).toMatch(/^[\w-]{43}$/);
  });

  it("rotates through the cookie; the old cookie gets 401", async () => {
    const first = refreshCookieValue(await login())!;

    const refreshed = await withCookie("/api/auth/refresh", first).expect(201);
    const rotated = refreshCookieValue(refreshed);
    expect(rotated).toMatch(/^[\w-]{43}$/);
    expect(rotated).not.toBe(first);
    expect((refreshed.body as { token: string }).token).toEqual(
      expect.any(String),
    );

    const reused = await withCookie("/api/auth/refresh", first).expect(401);
    // no clearing: a parallel refresh may just have set the rotated cookie
    expect(refreshCookieHeader(reused)).toBeUndefined();

    // the rotated cookie still works
    await withCookie("/api/auth/refresh", rotated!).expect(201);
  });

  it("refuses the cookie from a foreign or missing Origin (403, T13)", async () => {
    const cookie = refreshCookieValue(await login())!;

    await withCookie(
      "/api/auth/refresh",
      cookie,
      "https://evil.example",
    ).expect(403);
    await withCookie("/api/auth/refresh", cookie, "").expect(403);
    await withCookie("/api/auth/logout", cookie, "https://evil.example").expect(
      403,
    );

    // the refused calls left the session alone; logout from the frontend ends it
    const loggedOut = await withCookie("/api/auth/logout", cookie).expect(204);
    expect(refreshCookieValue(loggedOut)).toBe("");
    expect(refreshCookieHeader(loggedOut)).toMatch(/Path=\/api\/auth/);
    await withCookie("/api/auth/refresh", cookie).expect(401);
  });

  it("answers a refresh without any token with 401", async () => {
    await request(app.getHttpServer())
      .post("/api/auth/refresh")
      .set("Origin", origin())
      .send({})
      .expect(401);
  });

  it("clears the cookie on logout even without a session", async () => {
    const response = await request(app.getHttpServer())
      .post("/api/auth/logout")
      .set("Origin", origin())
      .send({})
      .expect(204);
    expect(refreshCookieValue(response)).toBe("");
  });
});
