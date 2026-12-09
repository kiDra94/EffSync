/** Reads the refresh-token cookie (#149, decision C1) from a test response. */
type WithHeaders = { headers: Record<string, unknown> };

/** The effsync_rt entry of a response's Set-Cookie header, or undefined. */
export function refreshCookieHeader(response: WithHeaders): string | undefined {
  const header = response.headers["set-cookie"] as string[] | undefined;
  return header?.find((cookie) => cookie.startsWith("effsync_rt="));
}

/** The cookie's value ("" when the cookie is cleared), or undefined. */
export function refreshCookieValue(response: WithHeaders): string | undefined {
  return refreshCookieHeader(response)
    ?.split(";")[0]
    .slice("effsync_rt=".length);
}

/** A session as the browser holds it: the access token and the cookie's refresh token. */
export interface Session {
  token: string;
  refreshToken: string;
}

/** The session a login, 2FA, password change or refresh answer started (#149 CK4). */
export function sessionOf(response: WithHeaders & { body: unknown }): Session {
  const refreshToken = refreshCookieValue(response);
  if (!refreshToken) {
    throw new Error("the answer set no refresh cookie");
  }
  return { token: (response.body as { token: string }).token, refreshToken };
}

/** Sends the refresh cookie the way the frontend does: with its Origin (decision C2). */
export function withRefreshCookie<
  T extends { set(name: string, value: string): T },
>(call: T, refreshToken: string): T {
  return call
    .set("Cookie", `effsync_rt=${refreshToken}`)
    .set("Origin", process.env.FRONTEND_URL as string);
}
