# Sign-in Cookie Progress – EffSync

This file is the running log for the sign-in cookie planned in [COOKIE_GOALS.md](COOKIE_GOALS.md) (issue #149). The earlier logs are [PROGRESS.md](PROGRESS.md) (#144) and [FRONTEND_PROGRESS.md](FRONTEND_PROGRESS.md) (#147).

Each work session adds one entry at the bottom (newest last) with:

- **Date and milestone(s)** worked on (e.g. `2026-12-08 – CK1`)
- **Done:** what was changed, with commits
- **Verified:** which checks were run and their results
- **Learned:** anything surprising about the code that later sessions should know
- **Failed / open:** what didn't work, was rolled back or is left unfinished, and why

---

## 2026-12-08 – CK1: Backend sets the cookie (additive)

**Done** (commit `#149: feat: refresh token in an httpOnly cookie`):
- **Dependencies:** `cookie-parser` and `@types/cookie-parser`, registered in `configureApp` (`app.setup.ts`), so the e2e app has them too.
- **`presentation/security/refresh-cookie.ts`:**
  - `setRefreshCookie` and `clearRefreshCookie` write `effsync_rt` with the flags of C1: `HttpOnly`, `SameSite=Strict`, `Path=/api/auth`, `Max-Age` 7 days, `Secure` only with `NODE_ENV=production`, no `Domain`.
  - `refreshCookieOf` reads it.
  - `assertFrontendOrigin` is the C2 check. It compares `Origin` with the origin part of `FRONTEND_URL`.
- **Routes that start a session** set the cookie: `login`, `2fa/verify`, `change-password` and the Google callback. The JSON answer and the fragment still carry the tokens until CK4.
- **`refresh` and `logout`:**
  - They take the cookie first and check the `Origin` (403 otherwise), else the body. `RefreshTokenDto.refreshToken` is optional now.
  - Without any token, `refresh` answers 401, where a missing body used to be 400.
  - `logout` always clears the cookie; without a token it ends nothing and answers 204, where it used to be 400.
- **Tests:**
  - New `test/refresh-cookie.e2e-spec.ts`: the flags, rotation through the cookie, the old cookie gets 401, a foreign or missing `Origin` gets 403 on refresh and logout, logout clears the cookie, and no token means 401.
  - New `refresh-cookie.spec.ts` (unit): `Secure` only in production, clearing with the same path and flags, reading, and the origin comparison.
  - Existing e2e specs now also expect the cookie:
    - `auth`: the login sets only this cookie, and the Google callback sets the fragment's token as the cookie
    - `session`: refresh sets the rotated cookie and logout clears it
    - `two-factor`, `password-change`, `api-auth-endpoints`
  - The shared reader is `test/setup/refresh-cookie.ts`.

**Verified:**
- The 5 new e2e tests failed against the old controller (5 of 5 red) and pass with the change.
- **S1:**
  - `lint:check` 0 problems
  - `tsc` clean
  - `knip` clean
  - depcruise: no violations and no cycles between contexts
  - `test:coverage` 722 of 722, thresholds held
  - `build` passes
  - `test:e2e` on `effsync_test`: 38 suites, 206 of 206
- **S5:** `act -j backend-tests` green (722) and `act -j backend-e2e` green (206).
- **S6:**
  - T13: `auth.e2e-spec.ts` (CORS, the only cookie) and `refresh-cookie.e2e-spec.ts` (the `Origin` check)
  - T49: `auth.e2e-spec.ts`
  - T51: `session.e2e-spec.ts` and `refresh-cookie.e2e-spec.ts`
  - T123: `session.e2e-spec.ts` and `api-auth-endpoints.e2e-spec.ts`
  - UC-01b: `two-factor.e2e-spec.ts`

  All green.
- **S4 baseline:** 50 uses of `localStorage` or `sessionStorage` in `frontend/src` outside specs. The frontend is unchanged in CK1.
- **Dev proxy:** Vite 7.2.6 with `changeOrigin` rewrites only `Host` for HTTP (`rewriteWsOrigin` concerns sockets), so the browser's `Origin: http://localhost:5173` reaches the backend and matches `FRONTEND_URL`. The unchanged frontend keeps working with the cookie it now receives.
- **Code review** (`code-review`, medium), 7 findings:
  - Fixed:
    - `refresh` cleared the cookie on any error. A 500 would have ended a valid session, and of two parallel refreshes the losing 401 could delete the cookie the winner had just set. It no longer clears; only logout does.
    - The `Origin` check compared the raw `FRONTEND_URL` string, so a trailing slash or `:443` would have refused the real frontend. It now compares `new URL(...).origin`, with a unit test.
    - `2fa/verify` and `change-password` started the session before issuing the access token, so a failure there would have left a cookie and an orphan session. The order is reversed.
    - This log didn't exist yet.
  - Kept:
    - A cookie with a fresh 7-day `Max-Age` can outlive its session after a rotation. The database decides; such a cookie just gets 401 (C1, "the database keeps the real expiry").
    - While the body route exists, a request that carries a cookie from another origin and a body token gets 403. That ends with CK4.

**Learned:**
- Prisma 7 blocks `migrate reset` in the e2e global setup for AI agents. The run needs `PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION` with the user's consent from this conversation, which was given for `effsync_test` only.
- `npm install` with the local npm 11 again dropped the optional `@emnapi` entries, and `npm ci` (npm 10, Node 22) in `act` refused the lockfile. That is the same trap as in #147. `npx npm@10.9.2 install --package-lock-only` from the committed lockfile adds only the new packages.
- `@Res({ passthrough: true })` keeps Nest's normal return handling while the handler sets cookies.

**Failed / open:** nothing for CK1.

## 2026-12-09 – CK2: Frontend uses the cookie, access token in memory

**Done** (commit `#149: feat: sign in through the refresh cookie, tokens in memory`):
- **`api/httpClient.js`:**
  - `withCredentials: true`.
  - The bearer token comes from the auth store (`currentToken()`).
  - `refreshSession()` posts without a body under the Web Lock `effsync-refresh` (decision C3; a plain call without Web Locks) and marks a 401 as `sessionEnded`.
  - The branch for another tab's rotation through `localStorage` is gone.
- **`stores/authStore.js`:**
  - `token`, `userId` and `userRole` live only in refs.
  - New `restoreSession()`: once per page load, shared by parallel callers; without a valid cookie the user stays signed out.
  - New `useResetToken()` for the password reset.
  - `logout()` posts without a body; `changePassword` and the 2FA login keep only the access token.
  - The dev mode's token comes from the env only.
  - `completeGoogleSignIn` and `authApi.getAuthProfile` are gone.
- **`router/guards.js`:** awaits `restoreSession()` before its first decision. A route with `meta.restoreSession: false` (the password reset) skips it.
- **`AuthCallbackView`:** removes any token from the fragment without using it, takes the session from the cookie and goes to the dashboard (the guard loads the user), or to the login with the Google error.
- **Token and user only from the store:**
  - `socketAuth.js` and `useChat.js` take the token from the store.
  - `DashboardView` and `TaskMembersList` read `userId` from the store.
  - `ResetPasswordView` hands the reset token to the store.
- **Cypress (decision C4):**
  - `cy.login` signs in through the API, and the browser keeps the cookie.
  - `cy.loginAs` puts back the role's newest cookie as a host-only cookie and checks it with a refresh; it signs in again only if that is refused.
  - An `afterEach` keeps the newest cookie of the test's role (`cy.task` in `cypress.config.js`).
  - `cy.visitAs` stubs `POST /auth/refresh` instead of writing `localStorage`.
  - `cy.cleanUpTask` gets its token through a refresh.
  - `oauth-callback.cy.js` follows the cookie flow.
- **`scripts/screenshots.mjs`:**
  - One form login per role.
  - Each page gets the role's newest cookie, and the rotated one is kept after each page, also when a step fails.
  - API calls get their token through the refresh route; a refused cookie means one new login.
  - A page that lands on the login stops the run.
- **CI `frontend-e2e`:** the API on `127.0.0.1:3001` like the page on `127.0.0.1:5173`. Before, the API was on `localhost`, a different site, so a `SameSite=Strict` cookie would never have been sent.

**Verified:**
- **Tests first:** the new `httpClient` spec failed 10 of 18 against the old client before the change.
- **S2:**
  - `lint` 0 problems
  - `knip` clean
  - `check:size`, `check:colors` and `check:i18n` (1007 keys) pass
  - `test:coverage` 1077 of 1077, thresholds held (`authStore.js` branches 95.9 %, with a new test for a failing profile-picture load; the removed refresh-token branches had pushed it to 89.8 %)
  - `build` passes
- **S3:** Cypress against a backend on the seeded test DB, 99 of 99 locally:
  - accessibility 87
  - create-task 1
  - documents 2
  - email-preferences 1
  - notifications 6
  - oauth-callback 2
- **S4:** 50 → 8 (language, the old theme keys, the 2FA challenge in `sessionStorage`, and one comment in `CalendarSettings.vue`). All are left for CK3.
- **S5:** `act -j frontend-tests` green; `act -j frontend-e2e` 99 of 99, which proves the `127.0.0.1` change works.
- **Browser check** (Playwright script):
  - After login: one cookie `effsync_rt` (`HttpOnly`, `SameSite=Strict`, `Path=/api/auth`), and `document.cookie` is empty.
  - A reload stays signed in.
  - Two tabs loaded at the same moment are both signed in (the Web Lock).
  - After logout the cookie is gone; the back button and a reload stay on `/login`.
  - Storage held only `language`.
- **Screenshot script:**
  - Teacher, student and admin: 20 shots, then 6 more, with 0 overflow and 0 axe violations, signing in once per role.
  - With a failing step (`/tasks|.gibt-es-nicht`) it reports the step's `TimeoutError`, and the seed users' settings are back to light/de (checked in the DB).
- **Code review** (`code-review`, medium), 8 findings:
  - Fixed:
    - A refresh that failed for a reason other than 401 (network, 429, 500) during a page load signed the user out for the rest of the page. Now only a refused cookie counts, and the next navigation tries again. Two tests.
    - The reset page brought back an earlier session from the cookie, and that session's refresh could replace the reset token. The route now has `meta.restoreSession: false`; guard test.
    - `cy.setCookie` with a domain created a domain cookie next to the server's host-only one. It now clears and sets `hostOnly: true`.
    - The screenshot script lost the rotated cookie when a step failed, and its `finally` then hid the real error behind a 401. Fixed as described above.
  - Kept:
    - Without Web Locks, two tabs could still race. Production runs on HTTPS only (T62), a secure context, and all supported browsers (NFA-15) have Web Locks.
    - A dropped Google `Set-Cookie` could restore an older session. With one domain (P1) the cookie is first-party, and CK4 removes the fragment tokens.
  - Open, both from before this issue:
    - A tab can switch users through a login in another tab, which was the same with the shared `localStorage`.
    - A 2FA Google sign-in with another user's session still in the browser lands in that session. CK3 handles it, when the challenge moves into the store.

**Learned:**
- Ports don't count for "same site", but hosts do: `127.0.0.1` and `localhost` are different sites. Locally everything runs on `localhost`.
- The test servers from the #147 session (backend on 3001, Vite on 5173, started 2026-12-08 20:03) were still running with the old build. I wasn't allowed to stop them, so this milestone ran on 3002/5174 (`FRONTEND_URL=http://localhost:5174`). Cypress and the screenshot script take `CYPRESS_baseUrl`/`CYPRESS_apiUrl` and `--base`/`--api`.
- The login page drops `?error=google` from the address and shows the message instead, so a test checks the alert, not the URL.

**Failed / open:**
- The two old findings above.
- The fragment tokens and `takeTokensFromHash`'s `refreshToken` stay until CK4.
