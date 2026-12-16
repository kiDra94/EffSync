import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { createTestApp } from "./setup/create-test-app";
import { refreshCookieHeader } from "./setup/refresh-cookie";

// Security review of #149 (T13, decision C6): since the login sets the
// session cookie, another site's form POST must not sign the victim's browser
// in to the attacker's account (login CSRF). The routes that set the cookie
// refuse a foreign Origin; a client without a browser sends none.
// Three logins per app instance: the login throttle allows 3 per minute.
describe("Login CSRF: the routes that set the cookie (e2e)", () => {
  let app: INestApplication<App>;
  const frontend = () => process.env.FRONTEND_URL as string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
  });

  afterAll(async () => {
    await app.close();
  });

  const login = (origin?: string) => {
    const call = request(app.getHttpServer()).post("/api/auth/login");
    return (origin ? call.set("Origin", origin) : call).send({
      identifier: "ffuchs",
      password: "password123",
    });
  };

  it("refuses a login from another site, also as a plain form, and sets no cookie", async () => {
    const response = await request(app.getHttpServer())
      .post("/api/auth/login")
      .set("Origin", "https://evil.example")
      .type("form")
      .send("identifier=ffuchs&password=password123")
      .expect(403);
    expect(refreshCookieHeader(response)).toBeUndefined();
  });

  it("signs in from the frontend and from a client without Origin", async () => {
    expect(
      refreshCookieHeader(await login(frontend()).expect(201)),
    ).toBeDefined();
    const fromTool = await login().expect(201);

    // the password change sets the cookie too
    await request(app.getHttpServer())
      .post("/api/auth/change-password")
      .set("Origin", "https://evil.example")
      .set(
        "Authorization",
        `Bearer ${(fromTool.body as { token: string }).token}`,
      )
      // a wrong current password: should the check ever go, the answer is a
      // 400 and the seed user's password stays as it is
      .send({ current_password: "falsch-1234", new_password: "egal-1234" })
      .expect(403);
  });

  it("refuses the 2FA step from another site", async () => {
    const challenge =
      "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOjR9.c2lnbmF0dXJlLW9ubHktZm9yLXNoYXBl";
    await request(app.getHttpServer())
      .post("/api/auth/2fa/verify")
      .set("Origin", "https://evil.example")
      .send({ challenge_token: challenge, code: "123456" })
      .expect(403);
  });
});
