# OAuth State Progress – EffSync

Log for issue #152 (plan: [OAUTH_STATE_GOALS.md](OAUTH_STATE_GOALS.md)). One entry per milestone.

## 2026-12-09 – OS1: The `state` cookie and its check

**Done** (`7568b67` `#152: feat: check an OAuth state in the Google sign-in`):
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

## 2026-12-09 – OS2: Every failed callback goes to the login page

**Decision C4** (asked during OS2): the two account conflicts (409) get their own message, since trying again won't help.

**Done** (`32b096b` `#152: feat: a failed Google callback goes back to the login page`):
- **`GoogleCallbackFilter`** now catches every exception on the callback (decision C3):
  - a wrong state, a cancel at Google (`?error=access_denied`), another error from Google, a failed code exchange, a failed session start: redirect to `/login?error=google`
  - `ConflictException` (the account is linked to another Google account, or the e-mail address belongs to another account): `/login?error=google-account`
  - The log has the message only, no request, so no code or state: an `HttpException` as a warning, anything else as an error. An answer already sent is logged but not redirected.
- **Controller:** the sign-in branch no longer catches a failed session start itself; the filter is the one place for the redirect and the log level (OS2 review). Its `Logger` is gone.
- **Frontend:** `LoginView.vue` maps `?error=google` and `?error=google-account` to their messages (a `Map`, so `?error=constructor` shows nothing). New texts `auth.error.googleAccount` in `de.json` and `en.json`.
- **Plan:** C4 in the Decisions log; R4 also names a sign-in that stays at Google longer than 10 minutes.

**Tests:**
- New `google-callback.filter.spec.ts` (6): the three kinds of failure, the conflict, the log levels, an answer already sent.
- New `test/google-callback-failure.e2e-spec.ts` (5):
  - with the real passport guard: a cancel at Google and another Google error go to `/login?error=google`, without a request to Google
  - with a replaced code exchange: an expired code goes to `?error=google`, both conflict messages go to `?error=google-account`
  - no `effsync_rt` in any of them
- `auth.controller.spec.ts`: a failed session start sets no cookie and rejects, for the filter.
- `LoginView.spec.js` (3): the conflict message without "try again", two unknown errors show nothing.
- All new tests failed before the change.

**Verified:**
- **S1:**
  - `lint:check`, `tsc`, `knip`, depcruise clean
  - `build` passes
  - unit tests 746 of 746 (6 new)
  - `test:e2e` 42 suites, 226 of 226 (5 new)
  - After the review fixes: unit, lint, `tsc`, `knip`, build and e2e again, all green.
- **S2:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build` pass; `test:coverage` 1084 of 1084 (3 new).
- **S3:** Cypress 101 of 101 (Chromium). This ran before the two backend review fixes, which only touch the callback's failure path that Cypress doesn't reach.
- **S6:**
  - T13: `oauth-state.e2e-spec.ts`, `google-callback-failure.e2e-spec.ts`
  - T49: `auth.e2e-spec.ts`
  - UC-01b: `two-factor.e2e-spec.ts`
- **Code review** (`code-review`, medium), 4 findings:
  - Fixed:
    - the controller's own try/catch next to the filter
    - the filter skipped the log when the answer was already sent
  - Kept:
    - Parallel starts or a sign-in longer than 10 minutes at Google fail with `?error=google` (risk R4, now noted in the plan).
    - A failure of the Google reset start also goes to `/login`, as C3 says; the conflict text names the administration, which fits there too.

**Learned:**
- `passport-oauth2` checks `?error=` before the state store and the token request: `access_denied` becomes `fail()` (a 401 from `AuthGuard`), every other error an `AuthorizationError` (a 500). So the cancel can be tested e2e with the real guard and no network.
- `@UseFilters` with `@Catch()` on one handler also catches the guards' exceptions for that route, so the filter covers the state guard and passport alike.

**Failed / open:**
- Nothing for OS2.

## 2026-12-09 – OS3: Docs, thesis and final verification

**Done** (docs commit `#152: docs: the OAuth state in the READMEs and the thesis alignment`):
- **`README.md` / `README.de.md`, "Authentication and CSRF":**
  - the Google callback's `state` check replaces the G14 exception: the cookie `effsync_oauth`, its flags, the check before the code exchange, the mode from the cookie
  - a failed Google sign-in goes back to the login page; the account conflicts get their own message
- **`documents/GOOGLE_OAUTH_SETUP.md`:** a section on the state cookie: the start route and the callback must be reached on the same host (`localhost`, not `127.0.0.1`, when `GOOGLE_CALLBACK_URL` says `localhost`). The callback URL itself is unchanged.
- **`THESIS_ALIGNMENT.md`:** T13 no longer names the Google exception and lists the #152 evidence and tests.
- **`FOLLOW_UP_PLAN.md`:** G14 marked done with the commits and decisions; struck through in the suggested order.
- **`OAUTH_STATE_GOALS.md`:** every box of the Definition of done ticked except the one that needs the manual check.

**Verified:**
- **S5:** `act`, all four jobs green:
  - backend-tests 746
  - backend-e2e 226
  - frontend-tests 1084
  - frontend-e2e (Cypress, Chrome) 101 of 101
- **S1–S3** as in OS2; no code changed in OS3.
- **S6:**
  - T13: `oauth-state.e2e-spec.ts`, `google-callback-failure.e2e-spec.ts`, `oauth-state.spec.ts`, `google-callback.filter.spec.ts`
  - T49: `auth.e2e-spec.ts`
  - UC-01b: `two-factor.e2e-spec.ts`
- **`security-review`** over `git diff c7d2da6` (backend and frontend): no finding with confidence 8 or higher. Checked:
  - passport-oauth2's null store ignores the state, so `GoogleStateGuard` is the only check, and it always runs first
  - no path creates a session or reset token without a valid state
  - arrays, objects and `j:` JSON cookies are refused by the string checks
  - the mode can't come from the URL
  - the filter's redirect uses only `FRONTEND_URL` and fixed values
  - neither the code nor the state reaches the log

**Learned:**
- Passport also exchanges a `code` on the start routes (`/auth/google?code=…`), since a `code` switches it to the exchange branch. The handlers there do nothing with the result: no cookie, no token. This was the same before #152.

**Manual Google check** (2026-12-09, dev DB, app on `localhost:5173`), passed:
- sign-in without and with 2FA
- the reset path ("Mit Google zurücksetzen") lands on the new-password page
- a cancel at Google goes back to the login page with its message

Google showed no account window when the browser was already signed in and had agreed before; the strategy sets no `prompt`, as before #152.

**Failed / open:**
- Nothing for OS3. Every box of the plan is ticked.
