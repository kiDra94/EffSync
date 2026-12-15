import { HttpException, HttpStatus } from "@nestjs/common";
import { LoginAttempts } from "./login-attempts";

// #179 (finding 1, D1): at most 5 failed sign-ins per account in 15 minutes,
// so a higher limit per IP address doesn't open the door to guessing
describe("LoginAttempts", () => {
  let now: number;
  let attempts: LoginAttempts;
  const MINUTE = 60_000;
  const fail = (key: string, times: number) => {
    for (let i = 0; i < times; i++) attempts.recordFailure(key);
  };
  const locked = (key: string) => {
    try {
      attempts.assertAllowed(key);
      return null;
    } catch (error) {
      return error as HttpException;
    }
  };

  beforeEach(() => {
    now = Date.parse("2026-12-15T08:00:00Z");
    attempts = new LoginAttempts(() => now);
  });

  it("allows five failures and locks the sixth attempt", () => {
    fail("user:4", 4);
    expect(locked("user:4")).toBeNull();
    fail("user:4", 1);
    const error = locked("user:4");
    expect(error?.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
    expect(error?.getResponse()).toMatchObject({
      error: "ACCOUNT_LOCKED",
      message:
        "Zu viele Fehlversuche für dieses Konto. Bitte warte 15 Minuten.",
    });
  });

  it("counts every account on its own", () => {
    fail("user:4", 5);
    expect(locked("user:4")).not.toBeNull();
    expect(locked("user:5")).toBeNull();
  });

  it("forgets a failure after 15 minutes", () => {
    fail("user:4", 1);
    now += 5 * MINUTE;
    fail("user:4", 4);
    expect(locked("user:4")).not.toBeNull();
    // the first failure leaves the window, four remain
    now += 10 * MINUTE + 1;
    expect(locked("user:4")).toBeNull();
  });

  it("starts from zero after a successful sign-in", () => {
    fail("user:4", 4);
    attempts.reset("user:4");
    fail("user:4", 4);
    expect(locked("user:4")).toBeNull();
  });

  it("keeps no entry for an account without recent failures", () => {
    fail("user:4", 2);
    now += 15 * MINUTE + 1;
    attempts.assertAllowed("user:4");
    expect(attempts.size).toBe(0);
  });
});
