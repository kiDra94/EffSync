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

## 2026-12-09 – CK3: No browser storage left

**Done** (commit `#149: feat: no browser storage, language in a cookie`):
- **`settingsStore.js`:**
  - The language before login is the readable cookie `effsync_lang` (decision C5: `Path=/`, `SameSite=Lax`, `Max-Age` of one year); after login the server setting wins as before (L2).
  - `takeLegacyTheme`, `LEGACY_KEYS` and the unused `THEMES` are gone.
- **The Google 2FA challenge** goes from `AuthCallbackView` to `LoginView` in the auth store's memory (`keepTwoFactorChallenge` / `takeTwoFactorChallenge`, read once), not through `sessionStorage`. It is dropped when a session starts.
- **Another user's session in the browser** (the CK2 review's older finding):
  - The callback logs it out before the code step.
  - The backend's Google callback clears `effsync_rt` when it redirects with a challenge. The cross-site redirect from Google doesn't carry the strict cookie, so it can only be cleared, not revoked.
- **New Cypress spec `session-storage.cy.js`,** against the real backend:
  - Signed in: storage is empty and the cookie is `httpOnly`.
  - A reload stays signed in with empty storage.
  - Logout through the account menu removes the cookie, and storage stays empty.
  - A reload then stays on the login page.
  - English on the login page sets `effsync_lang=en`, and survives a reload with empty storage.
- **`oauth-callback.cy.js`** checks that both storages are empty.
- **The screenshot script** sets the public pages' language with the cookie.
- **`CalendarSettings.vue`:** a comment no longer names `localStorage`.

**Verified:**
- **Tests first:** the new language tests in `settingsStore.spec.js` failed 4 of 31 against the CK2 store.
- **S2:**
  - `lint`, `knip`, `check:size`, `check:colors` and `check:i18n` pass
  - `test:coverage` 1081 of 1081, thresholds held
  - `build` passes
- **Backend:** `lint:check` clean, 722 unit tests pass (the controller test for the challenge redirect clears the cookie), `build` passes.
- **S3:** Cypress 101 of 101 locally (the new spec 2, oauth-callback 2, the rest unchanged).
- **S4: 0.** `grep -rnE "localStorage|sessionStorage" frontend/src --include=*.js --include=*.vue | grep -v '\.spec\.'` finds nothing.
- **S5:** `act -j frontend-tests` green; `act -j frontend-e2e` 101 of 101.
- **Screenshot script:** `/login` and `/register` in English via the cookie: 0 overflow, 0 axe violations.
- **Code review** (`code-review`, medium), 5 findings:
  - Fixed:
    - The challenge path depended on the guard's refresh. After a transient failure, the old user's cookie could come back on the way to the login and send the 2FA user to the old user's dashboard. The backend now clears the cookie on the challenge redirect, so there is nothing to come back.
    - A failed logout request left the old cookie valid in the browser. Same fix.
    - A left-over challenge could reopen the code step later. `startSession` drops it.
    - The `document.cookie` assertion proved nothing (the cookie's path is `/api/auth`). It is gone; the `httpOnly` check stays.
  - Kept:
    - A language picked before #149 lives in the old `localStorage` key, which the app no longer reads. Such users see German on the login page until they sign in, and their server setting applies again. A one-time migration would need `localStorage` code, and P4 keeps the old entries untouched.

**Learned:**
- `logout()` resets the settings, search and avatar stores. A view spec that triggers it needs those stores mocked with `reset`, or Vitest reports an unhandled rejection and `test:coverage` exits 1 although every test passed.
- A strict cookie isn't sent on the redirect back from Google (a cross-site navigation), so the callback can't read or revoke an earlier session; it can only clear the cookie.

**Failed / open:** the tab that switches users through another tab's login (from CK2) stays open.

## 2026-12-09 – CK4: Backend stops sending tokens in answers and URLs

**Done** (commit `#149: feat: refresh token only in the cookie, old sessions revoked`):
- **Answers:**
  - `login`, `2fa/verify` and `change-password` return the access token and the user; the refresh token goes only into the cookie.
  - `refresh` answers `{ token }`.
- **Google callback:**
  - It sets the cookie and redirects to `/auth-callback` without a fragment (only `#challenge=…` for 2FA users).
  - A failure starting the session now redirects to `/login?error=google` instead of answering with a JSON 500 page (an older code-review finding).
  - `AuthService.generateJwtFromGoogleUser` is no longer needed and is gone, with its test.
- **`refresh` and `logout`** read only the cookie. Neither route takes a body, so a token sent there is ignored; `RefreshTokenDto` is deleted.
- **Swagger:**
  - The new scheme `refresh-cookie` (`effsync_rt`, `@ApiCookieAuth`) is on both routes, with 401/403 answers.
  - The bearer description says every other route authenticates only with the header.
  - The texts say the two cookie routes can't be tried from Swagger UI.
- **Migration `20261209100000_revoke_sessions_for_cookie`** (decision P4, data only): sets `revoked_at` on every active refresh token, so copies in old browsers' `localStorage` are useless after the deploy.
- **Tests:**
  - The e2e specs read the refresh token from the cookie and send it with the frontend's `Origin`, through the new helpers `sessionOf` and `withRefreshCookie` in `test/setup/refresh-cookie.ts`.
  - New e2e checks: no answer and no redirect carries a refresh token (login, 2FA, password change, refresh, Google); a token in the refresh body is ignored while the same session still works through its cookie.
  - New `revoke-sessions-migration.e2e-spec.ts` runs the migration's SQL: an active session is revoked, an already revoked one keeps its time.
- **Frontend:** `takeTokensFromHash` no longer reads `refreshToken`; the test data of API answers lost its `refreshToken`.

**Verified:**
- **Tests first:** the changed e2e specs failed 7 of 32 against the CK3 controller (refresh tokens in JSON and the URL).
- **S1:**
  - `lint:check` clean, `tsc` clean
  - unit tests 722 of 722 (one removed with `generateJwtFromGoogleUser`, one added for the callback failure)
  - `test:e2e` on `effsync_test`: 39 suites, 208 of 208
- **S2:** `lint`, `knip`, `check:i18n` and `build` pass; `test:coverage` passes.
- **S3:** after the backend was rebuilt and the test DB reset and seeded (migrations including the new one), Cypress 101 of 101.
- **S5:**
  - `act -j backend-tests` 722
  - `act -j backend-e2e` 208
  - `act -j frontend-tests` 1081
  - `act -j frontend-e2e` 101

  All green.
- **S6:**
  - T13: `auth.e2e-spec.ts` (the only cookie; CORS) and `refresh-cookie.e2e-spec.ts` (`Origin`)
  - T49: `auth.e2e-spec.ts`
  - T51: `session.e2e-spec.ts` (15 minutes, rotation, expiry kept)
  - T123: `session.e2e-spec.ts` and `api-auth-endpoints.e2e-spec.ts`
  - UC-01b: `two-factor.e2e-spec.ts`
- **Browser check:** login, reload, two tabs and logout as in CK2, now with both storages empty at every step; `document.cookie` shows only `effsync_lang=de`.
- **Code review** (`code-review`, medium): no blocking finding; 5 findings.
  - Fixed:
    - The Google callback answered a failed session start with a JSON 500 page (older finding). It now redirects to the login with the Google message; unit test; logged through Nest's `Logger`.
    - The plan said "a body is rejected by the whitelist validation", but the routes take no body, so it is ignored. CK4 step 3 now says so, as the code and the e2e test do.
    - The migration test revokes every active session in the test DB, which only works because the e2e suites run one at a time. A comment says so.
    - The Swagger texts now say the two cookie routes can't be tried from Swagger UI.
  - Kept: a logout from a foreign `Origin` gets 403 and leaves the cookie, as decision C2 says. With one domain (P1) the frontend's `Origin` always matches.

**Learned:**
- In the session spec, a refresh rotates the shared `firstSession`; a later test has to use the rotated token.
- A route without a `@Body()` parameter never runs the global `ValidationPipe` on the body, so `forbidNonWhitelisted` doesn't apply there.

**Failed / open:** the tab that switches users through another tab's login (from CK2).

## 2026-12-09 – CK5: Docs, thesis and final verification

**Done:**
- **`867c855` `#149: fix: refuse a login from another site (login CSRF)`** (decision C6, found by the security review):
  - Since the login sets the session cookie, another site's plain form POST to `/auth/login` with the attacker's credentials would have left the attacker's session in the victim's browser. Before the fix the e2e test showed it: the urlencoded form from `https://evil.example` was accepted.
  - `rejectForeignOrigin` in `refresh-cookie.ts` refuses a foreign `Origin` (or, when `Origin` is missing, `Sec-Fetch-Site: cross-site`) with 403 on `login`, `2fa/verify` and `change-password`. Clients without a browser send neither header and still sign in.
  - Tests: new `test/login-csrf.e2e-spec.ts` (a foreign form login gets 403 and no cookie; the frontend's and a tool's login work; the password change and the 2FA step refuse a foreign `Origin`); helper and controller unit tests.
- **Docs commit `#149: docs: the sign-in cookie in the READMEs and the thesis alignment`:**
  - **`README.md` / `README.de.md`, "Authentication and CSRF":**
    - the cookie, its flags and routes; the access token in memory; no browser storage
    - CSRF: Bearer-only routes, `SameSite=Strict`, the `Origin` checks (C2, C6) and their one exception, the Google callback (G14)
    - one domain in production (P1)
    - the language cookie and consent
    - the revoke migration (P4)
  - The 2FA section no longer says the verify step returns a refresh token.
  - **`frontend/README.md` / `.de.md`:**
    - `cy.loginAs` keeps each role's newest cookie
    - `session-storage.cy.js`; `cy.visitAs` stubs the refresh
    - page and API on one host, `FRONTEND_URL` equal to the base origin
    - the screenshot script's login and its `--base` and `--api` options
  - **`THESIS_ALIGNMENT.md`:** T13 (new evidence, C2, C6, and the G14 gap), T51 and T123 name the new tests.
  - **`FOLLOW_UP_PLAN.md`:**
    - G12 is marked done with the commits and decisions.
    - New G14: an OAuth `state` for the Google sign-in. Login CSRF through the callback is older than #149, since before the fragment's tokens did the same; G14 is placed in the suggested order.
  - **`COOKIE_GOALS.md`:**
    - decision C6
    - CK4 step 3 corrected (the body is ignored)
    - the Definition of done ticked except the manual Google check

**Verified** (final run, with the backend rebuilt and the test DB reset and seeded):
- **S1:**
  - `lint:check` clean, `tsc` clean, `knip` clean, depcruise clean
  - `test:coverage` 724 of 724
  - `build` passes
  - `test:e2e` 40 suites, 211 of 211
- **S2:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `test:coverage` (1081) and `build` pass. No frontend code changed in CK5.
- **S3:** Cypress 101 of 101.
- **S4:** 0.
- **S5:** `act` all four jobs green:
  - backend-tests 724
  - backend-e2e 211
  - frontend-tests 1081
  - frontend-e2e 101

  The two backend jobs ran again after the last review fixes.
- **S6:**
  - T13: `refresh-cookie.e2e-spec.ts`, `login-csrf.e2e-spec.ts`, `auth.e2e-spec.ts`, `refresh-cookie.spec.ts`
  - T49: `auth.e2e-spec.ts`
  - T51: `session.e2e-spec.ts`, `httpClient.spec.js`, `authStore.spec.js`, `session-storage.cy.js`
  - T123: `session.e2e-spec.ts`, `api-auth-endpoints.e2e-spec.ts`, `session-storage.cy.js`
  - UC-01b: `two-factor.e2e-spec.ts`
- **Screenshot script:** 20 shots (teacher, student, admin, public; 375 and 1440 px; light and dark), 0 overflow, 0 axe violations, one login per role.
- **Browser check:** login, reload, two tabs, logout, back and reload; both storages empty at every step, the refresh cookie `HttpOnly`/`Strict`/`/api/auth`, `document.cookie` only `effsync_lang`.
- **`security-review`** over the branch: one finding, the login CSRF above (medium, confidence 8/10), fixed as C6.
- **Code review** (`code-review`, medium), 7 findings:
  - Fixed:
    - the stale 2FA text in both READMEs
    - the `Sec-Fetch-Site` fallback when `Origin` is missing
    - the e2e test sends a wrong current password, so a regression can't change the seed user
    - unit tests for the 403 per handler
    - the `FRONTEND_URL`-equals-base note in the frontend READMEs
    - the Google callback's login CSRF is named in README and T13 and planned as G14
  - Kept: the `Origin` check runs in the handler, after the login throttle. A foreign POST still uses one of the 3 login attempts a minute. That is a rate-limit concern, not a way in, and moving it into a guard before the throttler is a separate change.

**Learned:**
- Browsers keep even a `SameSite=Strict` cookie that the answer to a cross-site top-level form POST sets. "SameSite" protects which requests carry the cookie, not which responses may set it. A route that sets the session cookie needs its own CSRF check.
- Nest's Express adapter parses urlencoded bodies by default, so a plain HTML form reaches the JSON login.

**Manual Google sign-in check** (2026-12-09, by the user, dev DB with the revoke migration applied, backend on 3000, Vite on 5173):
- Without 2FA: Google sign-in lands on the dashboard; a reload keeps the session; Local and Session Storage stay empty; `effsync_rt` is `HttpOnly`, `Strict`, `/api/auth`; logout goes to the login page and removes the cookie.
- With 2FA: the login page asks for the code after the Google sign-in, the code leads to the dashboard, a reload keeps the session, the storage stays empty.
- Result: everything works. The last box of the Definition of done and CK5 are ticked.

**Failed / open:**
- G14 (OAuth `state`) and the tab that switches users through another tab's login (from CK2).
