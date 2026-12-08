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
