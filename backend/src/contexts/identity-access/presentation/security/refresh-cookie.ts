import { ForbiddenException } from "@nestjs/common";
import type { CookieOptions, Request, Response } from "express";
import { frontendUrl } from "../../../../shared/application/frontend-url";
import { REFRESH_TOKEN_TTL_MS } from "../../application/session.service";

/**
 * The refresh token's cookie (#149, decision C1): httpOnly, so no script in
 * the page can read it, and sent only to the auth routes. No Domain: frontend
 * and API share one domain behind the reverse proxy (decision P1).
 */
export const REFRESH_COOKIE = "effsync_rt";

function cookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    // production runs on HTTPS only (T62); local development on plain HTTP
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/auth",
  };
}

/** Sets the cookie for a new or rotated session; the database keeps the real expiry. */
export function setRefreshCookie(res: Response, refreshToken: string): void {
  res.cookie(REFRESH_COOKIE, refreshToken, {
    ...cookieOptions(),
    maxAge: REFRESH_TOKEN_TTL_MS,
  });
}

/** Clears the cookie; the browser only drops it for the same path and flags. */
export function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE, cookieOptions());
}

/** The refresh token from the cookie, or undefined. */
export function refreshCookieOf(req: Request): string | undefined {
  const value: unknown = (req.cookies as Record<string, unknown> | undefined)?.[
    REFRESH_COOKIE
  ];
  return typeof value === "string" && value !== "" ? value : undefined;
}

/**
 * CSRF protection for the routes that read the cookie (T13, decision C2):
 * browsers send Origin with every script POST, so only the frontend itself
 * passes. SameSite=Strict already keeps the cookie off cross-site requests.
 */
export function assertFrontendOrigin(req: Pick<Request, "headers">): void {
  if (!isFrontendOrigin(req)) {
    throw new ForbiddenException("Anfrage von fremder Herkunft abgelehnt");
  }
}

/**
 * Login CSRF (security review of #149, decision C6): the routes that set the
 * cookie (login, 2FA step, password change) refuse another site's request,
 * e.g. a form POST that would sign the victim's browser in to the attacker's
 * account. Browsers send Origin with every POST; a client without a browser
 * (curl, the tests) sends none and can't be made to act for a user. Where an
 * extension strips Origin, the browser's Sec-Fetch-Site still tells a
 * cross-site request apart (CK5 review).
 */
export function rejectForeignOrigin(req: Pick<Request, "headers">): void {
  const foreign =
    req.headers.origin !== undefined
      ? !isFrontendOrigin(req)
      : req.headers["sec-fetch-site"] === "cross-site";
  if (foreign) {
    throw new ForbiddenException("Anfrage von fremder Herkunft abgelehnt");
  }
}

function isFrontendOrigin(req: Pick<Request, "headers">): boolean {
  // the origin part only: a trailing slash or default port in FRONTEND_URL
  // must not lock out the real frontend
  return req.headers.origin === new URL(frontendUrl()).origin;
}
