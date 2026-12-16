import { ExecutionContext, INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { GoogleCallbackGuard } from "../src/contexts/identity-access/presentation/security/google-auth.guard";
import { createTestApp } from "./setup/create-test-app";
import {
  refreshCookieHeader,
  refreshCookieValue,
} from "./setup/refresh-cookie";
import { FIREFOX_LINUX, sessionRow } from "./setup/session-row";

// #152 (G14), decisions C1 and C2: the Google sign-in checks an OAuth state,
// so nobody can sign a victim in through their own callback URL (login CSRF)
describe("Google sign-in state (e2e)", () => {
  let app: INestApplication<App>;
  // the code exchange with Google; here it hands over a Google user
  const exchange = jest.fn((context: ExecutionContext) => {
    const req = context.switchToHttp().getRequest<{ user?: unknown }>();
    req.user = { userId: 4, username: "ffuchs", role: "student" };
    return true;
  });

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

  beforeEach(() => exchange.mockClear());

  type WithHeaders = { headers: Record<string, unknown> };
  const stateCookieHeader = (response: WithHeaders) =>
    (response.headers["set-cookie"] as string[] | undefined)?.find((cookie) =>
      cookie.startsWith("effsync_oauth="),
    );
  const stateCookieValue = (response: WithHeaders) =>
    stateCookieHeader(response)?.split(";")[0].slice("effsync_oauth=".length);

  /** Starts a sign-in with the real passport guard, as the browser does. */
  async function start(path: string) {
    const response = await request(app.getHttpServer())
      .get(`/api/auth/${path}`)
      .expect(302);
    const google = new URL(response.headers.location);
    return { response, google, cookie: stateCookieValue(response) as string };
  }

  const callback = (state: string | undefined, cookie?: string) => {
    const call = request(app.getHttpServer())
      .get("/api/auth/google/callback")
      .query({ code: "a-code", ...(state === undefined ? {} : { state }) });
    return cookie === undefined
      ? call
      : call.set("Cookie", `effsync_oauth=${cookie}`);
  };

  const expectLoginError = (response: WithHeaders) => {
    const location = new URL(response.headers.location as string);
    expect(location.origin).toBe(new URL(process.env.FRONTEND_URL!).origin);
    expect(location.pathname).toBe("/login");
    expect(location.search).toBe("?error=google");
    expect(refreshCookieHeader(response)).toBeUndefined();
  };

  describe("start", () => {
    it.each([
      ["google", "signin"],
      ["google/reset-password", "reset"],
    ])(
      "/auth/%s sets the state cookie and sends the same state to Google",
      async (path, mode) => {
        const { response, google, cookie } = await start(path);

        expect(google.hostname).toBe("accounts.google.com");
        const state = google.searchParams.get("state") as string;
        expect(state).toMatch(/^[\w-]{43}$/);
        expect(cookie).toBe(`${mode}.${state}`);

        const header = stateCookieHeader(response) as string;
        expect(header).toMatch(/; Max-Age=600;/);
        expect(header).toMatch(/; Path=\/api\/auth\/google;/);
        expect(header).toMatch(/; HttpOnly/);
        expect(header).toMatch(/; SameSite=Lax/);
        // Secure only in production (T62); the tests run on plain HTTP
        expect(header).not.toMatch(/; Secure/);
      },
    );

    it("makes a new state for every start", async () => {
      const first = await start("google");
      const second = await start("google");
      expect(first.google.searchParams.get("state")).not.toBe(
        second.google.searchParams.get("state"),
      );
    });
  });

  describe("callback", () => {
    it("signs in with the state of its own start and clears the state cookie", async () => {
      const { google, cookie } = await start("google");

      const response = await callback(
        google.searchParams.get("state") as string,
        cookie,
      )
        .set("User-Agent", FIREFOX_LINUX)
        .expect(302);

      expect(new URL(response.headers.location).pathname).toBe(
        "/auth-callback",
      );
      expect(refreshCookieHeader(response)).toMatch(/^effsync_rt=[\w-]{43};/);
      // #165: the session knows its device
      expect(
        (await sessionRow(app, refreshCookieValue(response) as string)).device,
      ).toBe("Firefox · Linux");
      expect(stateCookieValue(response)).toBe("");
      expect(exchange).toHaveBeenCalledTimes(1);
    });

    it("sends a reset token for the reset start, without a session", async () => {
      const { google, cookie } = await start("google/reset-password");

      const response = await callback(
        google.searchParams.get("state") as string,
        cookie,
      ).expect(302);

      const location = new URL(response.headers.location);
      expect(location.pathname).toBe("/reset-password");
      expect(location.hash).toMatch(/^#token=/);
      expect(refreshCookieHeader(response)).toBeUndefined();
    });

    // the attack: the attacker's own callback URL, opened in the victim's browser
    it.each([
      ["without a state", undefined, true],
      ["without the state cookie", "own", false],
      ["with another sign-in's state", "other", true],
    ])(
      "refuses a callback %s before the code exchange",
      async (_, state, withCookie) => {
        const own = await start("google");
        const other = await start("google");
        const states = {
          own: own.google.searchParams.get("state") as string,
          other: other.google.searchParams.get("state") as string,
        };

        const response = await callback(
          state && states[state as keyof typeof states],
          withCookie ? own.cookie : undefined,
        ).expect(302);

        expectLoginError(response);
        expect(exchange).not.toHaveBeenCalled();
        // the cookie stays for the real callback of its own start
        expect(stateCookieHeader(response)).toBeUndefined();
      },
    );

    // risk R1: the mode comes from the cookie, not from the URL
    it("starts no reset for ?state=reset-password", async () => {
      const response = await callback("reset-password").expect(302);

      expectLoginError(response);
      expect(exchange).not.toHaveBeenCalled();
    });

    // OS1 review: a forged link opened while the user is still at Google
    it("keeps a running sign-in alive after a forged callback", async () => {
      const { google, cookie } = await start("google");

      expectLoginError(await callback("forged", cookie).expect(302));
      const real = await callback(
        google.searchParams.get("state") as string,
        cookie,
      ).expect(302);

      expect(new URL(real.headers.location).pathname).toBe("/auth-callback");
    });
  });
});
