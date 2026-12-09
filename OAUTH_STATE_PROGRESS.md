# OAuth State Progress – EffSync

Log for issue #152 (plan: [OAUTH_STATE_GOALS.md](OAUTH_STATE_GOALS.md)). One entry per milestone.

## 2026-12-09 – OS1: The `state` cookie and its check

**Done:**
- **`oauth-state.ts`** (decision C1):
  - `startOAuthState(res, mode)` makes a random `state` (32 bytes, base64url) and sets `effsync_oauth=<mode>.<state>`: `HttpOnly`, `SameSite=Lax`, `Path=/api/auth/google`, `Max-Age` 10 minutes, `Secure` in production.
  - `takeOAuthState(req, res)` compares the callback's `state` with the cookie in constant time (length first) and returns the mode `signin` or `reset`. A matching state clears the cookie; anything else throws `OAuthStateError` (a 401 when no filter catches it).
- **Guards** (decision C2):
  - `GoogleAuthGuard` starts the sign-in with a fresh state; `GoogleResetAuthGuard` extends it with the mode `reset`.
  - The callback runs `GoogleStateGuard` first, then `GoogleCallbackGuard` (the passport code exchange). A wrong state never reaches Google.
  - `GoogleCallbackFilter` turns `OAuthStateError` into a redirect to `/login?error=google`.
- **Controller:** the callback reads the mode from `req.oauthMode`, no longer from `req.query.state` (risk R1).
- **`app.setup.ts`:** the `cookieParser` comment names the new cookie.

**Tests:**
- New `oauth-state.spec.ts` (15): flags, a new state per start, `Secure` in production, both modes, and 9 refused cases (no state, no cookie, another or shorter state, `reset-password`, a state list, an empty state, a cookie without or with an unknown mode).
- New `test/oauth-state.e2e-spec.ts` (10), with the real passport guard at the start:
  - both start routes set the cookie and redirect to `accounts.google.com` with the same state; a new state each time
  - sign-in and reset with a valid state; the cookie is cleared
  - no state, no cookie, or another sign-in's state: `/login?error=google`, no `effsync_rt`, the code exchange not called
  - `?state=reset-password` starts no reset
  - a forged callback doesn't cancel a running sign-in
- `auth.controller.spec.ts`: the reset test uses `oauthMode`; new test that `?state=reset-password` with the mode `signin` starts a session, not a reset.
- `auth.e2e-spec.ts`: the callback test takes its state from a real start and replaces `GoogleCallbackGuard` instead of `GoogleAuthGuard`.

**Verified:**
- **S1:**
  - `lint:check` clean, `tsc` clean, `knip` clean, depcruise clean (no violations, no context cycles)
  - `build` passes
  - unit tests 740 of 740 (16 new)
  - `test:e2e` 41 suites, 221 of 221 (10 new)
- **S3:** Cypress 101 of 101 (Chromium, backend `.env.test` on 3001, seeded test DB). No frontend change.
- **S6:**
  - T13: `oauth-state.e2e-spec.ts`, `oauth-state.spec.ts`
  - T49: `auth.e2e-spec.ts`
  - UC-01b: `two-factor.e2e-spec.ts`; the 2FA branch of the callback is unchanged (`auth.controller.spec.ts`)
- **Code review** (`code-review`, medium), 4 findings:
  - Fixed:
    - A wrong state cleared the cookie, so a forged callback link could cancel a sign-in still at Google. Now only a matching state clears it (unit and e2e test).
    - The `cookieParser` comment in `app.setup.ts`.
  - For OS2: a cancel at Google or a failed code exchange still shows JSON (risk R2, older than #152).
  - Kept: two parallel starts overwrite each other's cookie (risk R4, accepted in the plan).

**Learned:**
- `@nestjs/passport`'s `getAuthenticateOptions(context)` can set a cookie on the response and pass a per-request `state` to passport. With passport's default null store, the state goes to Google unchanged and isn't checked on the way back.
- On the callback, the same guard class would start a new state. So the start and the callback need different guard classes.
- `cypress run --browser chrome` needs Google Chrome; this machine has Chromium, so local runs use `--browser chromium`. CI keeps Chrome.

**Failed / open:**
- Nothing for OS1.
