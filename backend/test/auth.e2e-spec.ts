import { ExecutionContext, INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { GoogleAuthGuard } from "../src/contexts/identity-access/presentation/security/google-auth.guard";
import { createTestApp } from "./setup/create-test-app";
import { refreshCookieValue } from "./setup/refresh-cookie";

// Login, OAuth redirect and CSRF-by-design (GOALS.md M9, T49, T116, Q9, T13).
// Seed user Felix: username "ffuchs", e-mail "felix@student.htl.at".
describe("Authentication (e2e)", () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      // the real guard redirects to Google; here it hands over a Google user
      .overrideGuard(GoogleAuthGuard)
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
  it("sets no cookie on login but the refresh token's", async () => {
    const response = await login("ffuchs").expect(201);
    const cookies = response.headers["set-cookie"] as unknown as string[];
    expect(cookies).toHaveLength(1);
    expect(refreshCookieValue(response)).toBe(
      (response.body as { refreshToken: string }).refreshToken,
    );
  });

  // decision Q9: tokens in the URL fragment, no query parameters, no user object;
  // M12: the refresh token travels the same way
  it("redirects the Google callback with the tokens in the fragment and no query", async () => {
    const response = await request(app.getHttpServer())
      .get("/api/auth/google/callback")
      .expect(302);

    const location = new URL(response.headers.location);
    expect(location.pathname).toBe("/auth-callback");
    expect(location.search).toBe("");
    expect(location.hash).toMatch(
      /^#token=[\w-]+\.[\w-]+\.[\w-]+&refreshToken=[\w-]{43}$/,
    );
    // #149 CK1: the same refresh token is set as the cookie
    expect(refreshCookieValue(response)).toBe(
      new URLSearchParams(location.hash.slice(1)).get("refreshToken"),
    );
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

  // the global ThrottlerGuard runs before LocalAuthGuard: 3 logins per minute (the
  // three above), so the fourth is refused before the credentials are checked
  it("throttles the fourth login within a minute", async () => {
    await login("ffuchs").expect(429);
  });
});
