import { ForbiddenException } from "@nestjs/common";
import type { Request, Response } from "express";
import {
  REFRESH_COOKIE,
  assertFrontendOrigin,
  clearRefreshCookie,
  rejectForeignOrigin,
  refreshCookieOf,
  setRefreshCookie,
} from "./refresh-cookie";

// #149 CK1, decisions C1 and C2
describe("refresh cookie", () => {
  const env = { ...process.env };
  afterEach(() => {
    process.env = { ...env };
  });

  const response = () =>
    ({ cookie: jest.fn(), clearCookie: jest.fn() }) as unknown as Response & {
      cookie: jest.Mock;
      clearCookie: jest.Mock;
    };
  const request = (headers: Record<string, string>, cookies?: object) =>
    ({ headers, cookies }) as unknown as Request;

  it("sets an httpOnly, strict cookie for /api/auth that lasts 7 days", () => {
    process.env.NODE_ENV = "test";
    const res = response();
    setRefreshCookie(res, "abc");
    expect(res.cookie).toHaveBeenCalledWith(REFRESH_COOKIE, "abc", {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      path: "/api/auth",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  });

  it("marks the cookie Secure in production only", () => {
    process.env.NODE_ENV = "production";
    const res = response();
    setRefreshCookie(res, "abc");
    clearRefreshCookie(res);
    expect(res.cookie).toHaveBeenCalledWith(
      REFRESH_COOKIE,
      "abc",
      expect.objectContaining({ secure: true }),
    );
    // clearing needs the same path and flags, or the browser keeps the cookie
    expect(res.clearCookie).toHaveBeenCalledWith(REFRESH_COOKIE, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/api/auth",
    });
  });

  it("reads the cookie, and nothing from an empty or missing one", () => {
    expect(refreshCookieOf(request({}, { [REFRESH_COOKIE]: "abc" }))).toBe(
      "abc",
    );
    expect(refreshCookieOf(request({}, { [REFRESH_COOKIE]: "" }))).toBe(
      undefined,
    );
    expect(refreshCookieOf(request({}))).toBe(undefined);
  });

  it("accepts only FRONTEND_URL as Origin", () => {
    process.env.FRONTEND_URL = "https://effsync.example";
    expect(() =>
      assertFrontendOrigin(request({ origin: "https://effsync.example" })),
    ).not.toThrow();
    expect(() =>
      assertFrontendOrigin(request({ origin: "https://evil.example" })),
    ).toThrow(ForbiddenException);
    expect(() => assertFrontendOrigin(request({}))).toThrow(ForbiddenException);
  });

  // security review of #149: the routes that set the cookie refuse another
  // site's form POST (login CSRF); tools without a browser send no Origin
  it("refuses only a foreign Origin where tools may call without one", () => {
    process.env.FRONTEND_URL = "https://effsync.example";
    expect(() =>
      rejectForeignOrigin(request({ origin: "https://evil.example" })),
    ).toThrow(ForbiddenException);
    expect(() =>
      rejectForeignOrigin(request({ origin: "https://effsync.example" })),
    ).not.toThrow();
    expect(() => rejectForeignOrigin(request({}))).not.toThrow();
    // CK5 review: without Origin, the browser's Sec-Fetch-Site still decides
    expect(() =>
      rejectForeignOrigin(request({ "sec-fetch-site": "cross-site" })),
    ).toThrow(ForbiddenException);
    expect(() =>
      rejectForeignOrigin(request({ "sec-fetch-site": "same-origin" })),
    ).not.toThrow();
  });

  it("compares origins, not the spelling of FRONTEND_URL", () => {
    process.env.FRONTEND_URL = "https://effsync.example:443/";
    expect(() =>
      assertFrontendOrigin(request({ origin: "https://effsync.example" })),
    ).not.toThrow();
  });
});
