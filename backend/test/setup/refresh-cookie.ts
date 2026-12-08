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
