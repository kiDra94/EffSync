import { UnauthorizedException } from "@nestjs/common";
import { randomBytes, timingSafeEqual } from "node:crypto";
import type { CookieOptions, Request, Response } from "express";

/**
 * The Google sign-in's OAuth state (#152, G14, decision C1). Each start keeps
 * a random state in this cookie and sends it to Google; the callback only
 * goes on when Google brings back the same value. So another person's
 * callback URL can't sign this browser in (login CSRF). The API has no
 * session store, hence a cookie instead of passport's `state: true`.
 */
export const OAUTH_STATE_COOKIE = "effsync_oauth";

/** What the start asked for: a sign-in, or a new password (review M32). */
export type OAuthMode = "signin" | "reset";
const MODES: readonly OAuthMode[] = ["signin", "reset"];

const STATE_TTL_MS = 10 * 60 * 1000;

/** A missing or wrong state; the callback's filter turns it into the login page. */
export class OAuthStateError extends UnauthorizedException {
  constructor() {
    super("Google-Anmeldung ungültig, bitte erneut starten");
  }
}

function cookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    // production runs on HTTPS only (T62)
    secure: process.env.NODE_ENV === "production",
    // the redirect back from Google is a cross-site top-level navigation:
    // it carries Lax cookies, but not Strict ones
    sameSite: "lax",
    path: "/api/auth/google",
  };
}

/** Starts a Google sign-in: sets the cookie and returns the state for Google. */
export function startOAuthState(res: Response, mode: OAuthMode): string {
  const state = randomBytes(32).toString("base64url");
  res.cookie(OAUTH_STATE_COOKIE, `${mode}.${state}`, {
    ...cookieOptions(),
    maxAge: STATE_TTL_MS,
  });
  return state;
}

/**
 * Checks the callback's state against the cookie and returns the mode. A
 * matching state clears the cookie, so it works only once. A wrong one leaves
 * it: a forged callback link can't cancel a sign-in still at Google (OS1
 * review), and the cookie only ever matches its own start's state.
 */
export function takeOAuthState(req: Request, res: Response): OAuthMode {
  const cookie: unknown = (
    req.cookies as Record<string, unknown> | undefined
  )?.[OAUTH_STATE_COOKIE];
  const returned: unknown = req.query?.state;
  if (typeof cookie !== "string" || typeof returned !== "string") {
    throw new OAuthStateError();
  }

  const dot = cookie.indexOf(".");
  const mode = cookie.slice(0, dot) as OAuthMode;
  const expected = Buffer.from(cookie.slice(dot + 1));
  const actual = Buffer.from(returned);
  if (
    dot < 0 ||
    !MODES.includes(mode) ||
    expected.length === 0 ||
    expected.length !== actual.length ||
    !timingSafeEqual(expected, actual)
  ) {
    throw new OAuthStateError();
  }
  res.clearCookie(OAUTH_STATE_COOKIE, cookieOptions());
  return mode;
}
