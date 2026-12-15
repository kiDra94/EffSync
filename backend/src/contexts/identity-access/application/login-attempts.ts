import {
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Optional,
} from "@nestjs/common";

/** At most this many failed sign-ins per account … */
export const MAX_FAILED_SIGN_INS = 5;
/** … within this window (#179, finding 1, decision D1). */
export const FAILED_SIGN_IN_WINDOW_MS = 15 * 60_000;
/** Tests hand in their own clock. */
export const LOGIN_ATTEMPTS_CLOCK = "LOGIN_ATTEMPTS_CLOCK";
// past this many entries, the ones without recent failures are dropped
const PRUNE_ABOVE = 10_000;

/**
 * Failed sign-ins per account (#179, finding 1, D1): the limit per IP address
 * is high enough for a class behind one NAT address, so guessing one
 * account's password is limited here. After 5 failures in 15 minutes the
 * account is refused, also with the right password, until the oldest failure
 * leaves the window; a successful sign-in starts from zero. In memory: one
 * backend process (README), and a restart forgets the counts.
 */
@Injectable()
export class LoginAttempts {
  private readonly failures = new Map<string, number[]>();
  private readonly now: () => number;

  constructor(@Optional() @Inject(LOGIN_ATTEMPTS_CLOCK) clock?: () => number) {
    this.now = clock ?? Date.now;
  }

  /** Throws 429 ACCOUNT_LOCKED when the account has too many recent failures. */
  assertAllowed(key: string): void {
    if (this.recent(key).length >= MAX_FAILED_SIGN_INS) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          error: "ACCOUNT_LOCKED",
          message:
            "Zu viele Fehlversuche für dieses Konto. Bitte warte 15 Minuten.",
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  recordFailure(key: string): void {
    this.failures.set(key, [...this.recent(key), this.now()]);
    if (this.failures.size > PRUNE_ABOVE) {
      for (const stored of [...this.failures.keys()]) this.recent(stored);
    }
  }

  reset(key: string): void {
    this.failures.delete(key);
  }

  /** How many accounts have recent failures (for the tests). */
  get size(): number {
    return this.failures.size;
  }

  // the failures still in the window; an account without any is forgotten
  private recent(key: string): number[] {
    const since = this.now() - FAILED_SIGN_IN_WINDOW_MS;
    const kept = (this.failures.get(key) ?? []).filter((at) => at > since);
    if (kept.length === 0) this.failures.delete(key);
    else this.failures.set(key, kept);
    return kept;
  }
}
