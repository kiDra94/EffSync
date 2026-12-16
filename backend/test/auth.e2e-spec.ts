import { ExecutionContext, INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { GoogleCallbackGuard } from "../src/contexts/identity-access/presentation/security/google-auth.guard";
import { createTestApp } from "./setup/create-test-app";
import { refreshCookieValue } from "./setup/refresh-cookie";

// Login, OAuth redirect and CSRF-by-design (GOALS.md M9, T49, T116, Q9, T13).
// Seed user Felix: username "ffuchs", e-mail "felix@student.htl.at".
describe("Authentication (e2e)", () => {
  let app: INestApplication<App>;
  // #179: the sign-in limit per address is AUTH_THROTTLE_LIMIT (default 20);
  // these tests count on 3
  const limitBefore = process.env.AUTH_THROTTLE_LIMIT;

  beforeAll(async () => {
    process.env.AUTH_THROTTLE_LIMIT = "3";
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      // the real guard redirects to Google; here it hands over a Google user
      .overrideGuard(GoogleCallbackGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          const req = context.switchToHttp().getRequest<{ user?: unknown }>();
          req.user = { userId: 4, username: "ffuchs", role: "student" };
          return true;
        },
      })
      .compile();
    app = await createTestApp(moduleFixture);
  });

  afterAll(async () => {
    await app.close();
    if (limitBefore === undefined) delete process.env.AUTH_THROTTLE_LIMIT;
    else process.env.AUTH_THROTTLE_LIMIT = limitBefore;
  });

  const login = (identifier: string) =>
    request(app.getHttpServer())
      .post("/api/auth/login")
      .send({ identifier, password: "password123" });

  // THESIS: T49, T116 – LocalAuthGuard accepts the username or the e-mail address
  it("logs in with the username", async () => {
    const response = await login("ffuchs").expect(201);
    expect((response.body as { token?: string }).token).toEqual(
      expect.any(String),
    );
  });

  it("logs in with the e-mail address, in any letter case", async () => {
    const response = await login("Felix@Student.HTL.at").expect(201);
    expect((response.body as { username: string }).username).toBe("ffuchs");
  });

  // THESIS: T13 – the API authenticates with the bearer header; the only
  // cookie is the refresh token's, for /auth only (#149, decision C2)
  it("sets no cookie on login but the refresh token's, which no answer repeats", async () => {
    const response = await login("ffuchs").expect(201);
    const cookies = response.headers["set-cookie"] as unknown as string[];
    expect(cookies).toHaveLength(1);
    expect(refreshCookieValue(response)).toMatch(/^[\w-]{43}$/);
    // #149 CK4: only the httpOnly cookie carries it
    expect(response.body).not.toHaveProperty("refreshToken");
    expect(JSON.stringify(response.body)).not.toContain(
      refreshCookieValue(response),
    );
  });

  // decision Q9, #149 CK4: the callback sets the session as the httpOnly
  // cookie and redirects without any token, query or user object
  it("redirects the Google callback without tokens and sets the session cookie", async () => {
    // #152: a valid state from the sign-in's start (oauth-state.e2e-spec.ts)
    const start = await request(app.getHttpServer())
      .get("/api/auth/google")
      .expect(302);
    const state = new URL(start.headers.location).searchParams.get("state");
    const response = await request(app.getHttpServer())
      .get("/api/auth/google/callback")
      .query({ code: "a-code", state })
      .set("Cookie", `effsync_oauth=signin.${state}`)
      .expect(302);

    const location = new URL(response.headers.location);
    expect(location.pathname).toBe("/auth-callback");
    expect(location.search).toBe("");
    expect(location.hash).toBe("");
    expect(refreshCookieValue(response)).toMatch(/^[\w-]{43}$/);
  });

  // THESIS: T13 – CORS is limited to FRONTEND_URL
  it("answers a preflight from a foreign origin without Access-Control-Allow-Origin", async () => {
    const response = await request(app.getHttpServer())
      .options("/api/auth/login")
      .set("Origin", "https://evil.example")
      .set("Access-Control-Request-Method", "POST");

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("allows the preflight from FRONTEND_URL", async () => {
    const origin = process.env.FRONTEND_URL as string;
    const response = await request(app.getHttpServer())
      .options("/api/auth/login")
      .set("Origin", origin)
      .set("Access-Control-Request-Method", "POST");

    expect(response.headers["access-control-allow-origin"]).toBe(origin);
  });

  // the global ThrottlerGuard runs before LocalAuthGuard: 3 logins per minute here
  // (the three above), so the fourth is refused before the credentials are checked
  it("throttles the fourth login within a minute", async () => {
    await login("ffuchs").expect(429);
  });
});
