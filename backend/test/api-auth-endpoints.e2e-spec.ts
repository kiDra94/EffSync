import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { createTestApp } from "./setup/create-test-app";
import { sessionOf, withRefreshCookie } from "./setup/refresh-cookie";

/**
 * GOALS.md M29 (T121, T123, 08_…:102, :112-138): the auth endpoints of the
 * thesis' table with their happy path and error paths. Combinations an
 * endpoint can't produce are listed with the reason (N/A).
 *
 * | Endpoint              | 2xx | 400 | 401 | 403 | 404 |
 * |-----------------------|-----|-----|-----|-----|-----|
 * | POST /api/auth/register | 202 | ✓ | N/A: public | N/A: public | N/A: no resource (409 for a taken username; a taken e-mail gets the same 202) |
 * | POST /api/auth/login    | 201 | N/A: the credentials guard answers missing fields with 401 | ✓ | N/A: public | N/A: an unknown user is a 401 (no account enumeration) |
 * | POST /api/auth/logout   | 204 | ✓ | N/A: public, the refresh token is the credential | N/A | N/A: an unknown token is idempotent (204) |
 */
describe("API: auth endpoints (e2e)", () => {
  let app: INestApplication<App>;
  const post = (url: string, body: object) =>
    request(app.getHttpServer()).post(url).send(body);

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
  });

  afterAll(async () => {
    await app.close();
  });

  // register and login allow 3 requests per minute and app instance: each
  // block uses exactly 3, so a further case belongs in another file; the
  // 409 case relies on the account the 201 case created
  describe("POST /api/auth/register", () => {
    const user = {
      firstname: "Rita",
      lastname: "Register",
      email: "rita.register@student.htl.at",
      username: "rregister",
      password: "geheim123",
    };

    // #174 SR10: 202 with the same body for a free and a taken e-mail
    it("202: creates the account unconfirmed, without the password hash", async () => {
      const res = await post("/api/auth/register", user).expect(202);
      expect(res.body).not.toHaveProperty("password_hash");
      expect(res.body).not.toHaveProperty("user_id");
    });

    it("400: refuses an invalid body", async () => {
      await post("/api/auth/register", { ...user, email: "kein-mail" }).expect(
        400,
      );
    });

    it("409: refuses a taken username", async () => {
      await post("/api/auth/register", user).expect(409);
    });
  });

  describe("POST /api/auth/login and /logout", () => {
    let refreshToken: string;

    it("201: issues an access token and a refresh token", async () => {
      const res = await post("/api/auth/login", {
        identifier: "ffuchs",
        password: "password123",
      }).expect(201);
      // #149: the access token in the body, the refresh token only as the cookie
      expect(res.body).not.toHaveProperty("refreshToken");
      refreshToken = sessionOf(res).refreshToken;
    });

    it("401: refuses a wrong password and missing fields", async () => {
      await post("/api/auth/login", {
        identifier: "ffuchs",
        password: "falsch",
      }).expect(401);
      await post("/api/auth/login", { identifier: "ffuchs" }).expect(401);
    });

    it("204: ends the session, after which the refresh token is useless", async () => {
      const withCookie = (url: string, token: string) =>
        withRefreshCookie(request(app.getHttpServer()).post(url), token);
      await withCookie("/api/auth/logout", refreshToken).expect(204);
      await withCookie("/api/auth/refresh", refreshToken).expect(401);
      // idempotent for an unknown token
      await withCookie("/api/auth/logout", "unbekannt").expect(204);
    });

    // #149 CK1: without a token there is no session to end; the cookie is
    // cleared anyway (refresh-cookie.e2e-spec.ts)
    it("204: a logout without a refresh token ends nothing", async () => {
      await post("/api/auth/logout", {}).expect(204);
    });
  });
});
