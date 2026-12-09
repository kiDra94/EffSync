import type { Request, Response } from "express";
import {
  OAUTH_STATE_COOKIE,
  OAuthStateError,
  startOAuthState,
  takeOAuthState,
} from "./oauth-state";

// #152 OS1, decision C1: the Google sign-in's state lives in a short-lived cookie
describe("OAuth state", () => {
  const env = { ...process.env };
  afterEach(() => {
    process.env = { ...env };
  });

  const response = () =>
    ({ cookie: jest.fn(), clearCookie: jest.fn() }) as unknown as Response & {
      cookie: jest.Mock;
      clearCookie: jest.Mock;
    };
  const request = (state: unknown, cookie?: string) =>
    ({
      query: state === undefined ? {} : { state },
      cookies: cookie === undefined ? {} : { [OAUTH_STATE_COOKIE]: cookie },
    }) as unknown as Request;

  const cookieOptions = {
    httpOnly: true,
    secure: false,
    // the redirect back from Google is a cross-site top-level navigation,
    // which carries Lax cookies but not Strict ones
    sameSite: "lax",
    path: "/api/auth/google",
  };

  it("sets a random state with its mode in an httpOnly Lax cookie for 10 minutes", () => {
    process.env.NODE_ENV = "test";
    const res = response();

    const state = startOAuthState(res, "signin");

    expect(state).toMatch(/^[\w-]{43}$/);
    expect(res.cookie).toHaveBeenCalledWith(
      OAUTH_STATE_COOKIE,
      `signin.${state}`,
      { ...cookieOptions, maxAge: 10 * 60 * 1000 },
    );
  });

  it("makes a new state for every start", () => {
    const res = response();
    expect(startOAuthState(res, "signin")).not.toBe(
      startOAuthState(res, "signin"),
    );
  });

  it("marks the cookie Secure in production only", () => {
    process.env.NODE_ENV = "production";
    const res = response();
    startOAuthState(res, "reset");
    expect(res.cookie).toHaveBeenCalledWith(
      OAUTH_STATE_COOKIE,
      expect.stringMatching(/^reset\./),
      expect.objectContaining({ secure: true }),
    );
  });

  it.each(["signin", "reset"] as const)(
    "returns the mode %s for the matching state and clears the cookie",
    (mode) => {
      process.env.NODE_ENV = "test";
      const res = response();
      const state = startOAuthState(res, mode);

      expect(takeOAuthState(request(state, `${mode}.${state}`), res)).toBe(
        mode,
      );
      expect(res.clearCookie).toHaveBeenCalledWith(
        OAUTH_STATE_COOKIE,
        cookieOptions,
      );
    },
  );

  const state = "a".repeat(43);
  it.each([
    ["no state in the URL", undefined, `signin.${state}`],
    ["no cookie", state, undefined],
    ["another state", "b".repeat(43), `signin.${state}`],
    ["a shorter state", state.slice(1), `signin.${state}`],
    ["the old fixed reset state", "reset-password", `signin.${state}`],
    ["a state list", [state, state], `signin.${state}`],
    ["an empty state", "", "signin."],
    ["a cookie without mode", state, state],
    ["an unknown mode", state, `admin.${state}`],
  ])(
    "refuses %s and keeps the cookie for its own callback",
    (_, query, cookie) => {
      const res = response();
      expect(() => takeOAuthState(request(query, cookie), res)).toThrow(
        OAuthStateError,
      );
      // OS1 review: a forged callback link must not cancel a running sign-in
      expect(res.clearCookie).not.toHaveBeenCalled();
    },
  );

  it("is a 401 when no filter turns it into a redirect", () => {
    expect(new OAuthStateError().getStatus()).toBe(401);
  });
});
