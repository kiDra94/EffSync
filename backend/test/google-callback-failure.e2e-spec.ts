import {
  ConflictException,
  ExecutionContext,
  INestApplication,
} from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { GoogleCallbackGuard } from "../src/contexts/identity-access/presentation/security/google-auth.guard";
import { createTestApp } from "./setup/create-test-app";
import { refreshCookieHeader } from "./setup/refresh-cookie";

// #152 OS2 (decisions C3, C4, risk R2): a failed Google callback goes back to
// the login page, not to a JSON 401 or 500
type WithHeaders = { headers: Record<string, unknown> };

/** Starts a Google sign-in; returns its state and the cookie to send back. */
async function start(app: INestApplication<App>) {
  const response = await request(app.getHttpServer())
    .get("/api/auth/google")
    .expect(302);
  const state = new URL(response.headers.location).searchParams.get(
    "state",
  ) as string;
  return { state, cookie: `effsync_oauth=signin.${state}` };
}

const loginError = (response: WithHeaders) => {
  const location = new URL(response.headers.location as string);
  expect(refreshCookieHeader(response)).toBeUndefined();
  return `${location.pathname}${location.search}`;
};

describe("Google callback failures, real passport (e2e)", () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
  });

  afterAll(async () => {
    await app.close();
  });

  // Google calls the callback with ?error=access_denied when the user cancels;
  // passport fails before any request to Google
  it("sends a cancel at Google to the login page", async () => {
    const { state, cookie } = await start(app);

    const response = await request(app.getHttpServer())
      .get("/api/auth/google/callback")
      .query({ error: "access_denied", state })
      .set("Cookie", cookie)
      .expect(302);

    expect(loginError(response)).toBe("/login?error=google");
  });

  it("sends another error from Google to the login page", async () => {
    const { state, cookie } = await start(app);

    const response = await request(app.getHttpServer())
      .get("/api/auth/google/callback")
      .query({ error: "server_error", state })
      .set("Cookie", cookie)
      .expect(302);

    expect(loginError(response)).toBe("/login?error=google");
  });
});

describe("Google callback failures in the code exchange (e2e)", () => {
  let app: INestApplication<App>;
  const exchange = jest.fn<boolean, [ExecutionContext]>();

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideGuard(GoogleCallbackGuard)
      .useValue({ canActivate: exchange })
      .compile();
    app = await createTestApp(moduleFixture);
  });

  afterAll(async () => {
    await app.close();
  });

  const callbackFailingWith = async (failure: Error) => {
    exchange.mockImplementationOnce(() => {
      throw failure;
    });
    const { state, cookie } = await start(app);
    return request(app.getHttpServer())
      .get("/api/auth/google/callback")
      .query({ code: "a-code", state })
      .set("Cookie", cookie)
      .expect(302);
  };

  it("sends an expired or reused code to the login page", async () => {
    const response = await callbackFailingWith(
      new Error("TokenError: Bad Request"),
    );
    expect(loginError(response)).toBe("/login?error=google");
  });

  // decision C4: trying again won't help here
  it.each([
    "Dieses Konto ist mit einem anderen Google-Konto verknüpft",
    "Diese E-Mail-Adresse gehört bereits zu einem Konto",
  ])("sends the account conflict '%s' to its own message", async (message) => {
    const response = await callbackFailingWith(new ConflictException(message));
    expect(loginError(response)).toBe("/login?error=google-account");
  });
});
