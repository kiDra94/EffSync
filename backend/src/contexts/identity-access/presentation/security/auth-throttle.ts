import { Throttle } from "@nestjs/throttler";

/** Sign-in requests per IP address and minute without AUTH_THROTTLE_LIMIT. */
export const AUTH_THROTTLE_DEFAULT = 20;

/**
 * The limit per IP address of the sign-in routes (#179, finding 1, D1):
 * AUTH_THROTTLE_LIMIT, else 20 a minute, high enough for a class behind one
 * school NAT address. Read on every request, so a test can set it; the
 * failed sign-ins per account are limited on their own (LoginAttempts).
 */
export function authThrottleLimit(): number {
  const value = Number(process.env.AUTH_THROTTLE_LIMIT);
  return Number.isInteger(value) && value >= 1 ? value : AUTH_THROTTLE_DEFAULT;
}

/** The throttle of login, registration, password and 2FA routes. */
export const AuthThrottle = () =>
  Throttle({ default: { limit: () => authThrottleLimit(), ttl: 60_000 } });
