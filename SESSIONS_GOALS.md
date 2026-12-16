# Sessions Goals – EffSync

Issue #165, branch `165-active-sessions-in-the-profile` (from `development` at `c2fc0d1`). Analysis date: 2026-12-11.

This file plans G7 in [FOLLOW_UP_PLAN.md](FOLLOW_UP_PLAN.md): the profile lists the user's active sessions with their device, and one can be signed out.

Progress is logged in [SESSIONS_PROGRESS.md](SESSIONS_PROGRESS.md), created in milestone SE1.

Status: **the device question decided by you 2026-12-10 in #165 (browser and OS only, no IP). D1–D5 are mine, for your check. SE1–SE3 done; your manual check passed 2026-12-11.**

## Summary

- A session keeps a stable id, when it started, when it was last used and its device ("Firefox · Linux") through every refresh.
- `GET /auth/sessions` lists the own active sessions and marks "dieses Gerät"; `DELETE /auth/sessions/:id` signs one out.
- A new profile tab "Sitzungen" shows the list with a button per other session.
- No IP address is stored.

## 1. Analysis

### 1.1 What exists

- **Table `refresh_tokens`** (#144 M12, #149): `id`, `user_id`, `token_hash`, `expires_at`, `revoked_at`. No time of creation, no device.
- **Rotation** (`session.service.ts`): every refresh revokes the row and creates a new one with the old expiry. So one sign-in is a chain of rows, and the row id changes about every 15 minutes (the access token's life).
- **Starts:** the login, the 2FA step, the Google callback and the password change call `sessions.start(userId)`.
- **Ends:** logout revokes the cookie's row; the password change, a reset and switching 2FA on or off revoke all of the user's rows; a nightly job deletes the expired ones.
- **Cookie:** `effsync_rt`, httpOnly, `SameSite=Strict`, `Path=/api/auth`. Only `/auth/refresh` and `/auth/logout` read it (T13).
- **Profile:** `UserProfileView.vue` has the tabs Profil, Sicherheit, Benachrichtigungen and E-Mail (`?tab=`). The old "Aktivität" tab with made-up data was removed in #147 FE16.
- **Tests:** `backend/test/session.e2e-spec.ts`, `refresh-cookie.e2e-spec.ts`, the `test/setup/refresh-cookie.ts` helpers; `UserProfileView.spec.js`.

### 1.2 Thesis claims touched

- **T51** (refresh token) and **T123** (logout): unchanged in behavior; the rows carry more.
- **T13** (CSRF): a third route reads the cookie, `GET /auth/sessions`, only to mark the current session. It changes nothing and needs the Bearer token too, so the protection by design holds. `DELETE /auth/sessions/:id` reads no cookie.

## 2. Definition of done

- [x] Migration: `refresh_tokens` gets `session_id` (UUID), `created_at`, `last_used_at` and `device`; existing rows get a fresh id and "now". (e2e)
- [x] A sign-in (password, 2FA, Google, password change) stores the device; a refresh keeps the session id, the start and the expiry, and moves `last_used_at`. (e2e)
- [x] The user-agent parsing: the common browsers and systems, `null` for anything unknown or missing. (unit)
- [x] `GET /auth/sessions`: only the own active sessions, newest use first, with device, start and last use; the cookie's session is marked `current`. (e2e)
- [x] `DELETE /auth/sessions/:id`: signs that session out, after which its cookie can't refresh; someone else's or an unknown id gives 404; other sessions stay. (e2e)
- [x] Profile tab "Sitzungen": the list with "Dieses Gerät", a button "Abmelden" per other session with a confirmation, an error and an empty state. (component)
- [x] Cypress: the tab lists the session and marks it; axe clean.
- [x] de and en texts; `check:i18n` green.
- [x] CI green: all jobs, Cypress in Chrome and Edge, run locally with `act`.
- [x] Docs: `FOLLOW_UP_PLAN.md` (G7 done), `THESIS_ALIGNMENT.md` (T13, T51), the API overview in the READMEs if it lists the auth routes.
- [x] Your manual check with two browsers.

## 3. Constraints

- Store browser and OS only, never the IP address or the full user agent.
- The cookie keeps its path `/api/auth` (#149).
- e2e and Cypress run against the test DB (`effsync_test`, port 5433, `.env.test`), never the dev DB. The dev DB gets the migration with `prisma migrate deploy` before your manual check.
- `thesis/` is read-only.
- English in code, docs and git; German UI texts with English translations.

## 4. Milestones

### Standard checks

- **S1 Backend:** `lint:check`, `tsc`, `knip`, depcruise, `build`, unit tests, `test:e2e`.
- **S2 Frontend:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build`, `test:coverage`.
- **S3 Cypress:** the preview build against the backend on the test DB, in Chromium.
- **S4 `act`:** all jobs, `frontend-e2e` in both browsers.

### Milestones

- [x] **SE1: The sessions in the backend**
  - Migration and schema (D2, D3).
  - `deviceOf(userAgent)` in the identity-access application layer.
  - `SessionService.start(userId, userAgent)` and `refresh(token, userAgent)` carry the session; the four starts pass the request's user agent.
  - `SessionService.list(userId, cookieToken)` and `revoke(userId, sessionId)`; repository methods for both.
  - `GET /auth/sessions` and `DELETE /auth/sessions/:id` (D1), with Swagger docs.
  - **Done when:** points 1–5 of section 2 pass; S1 green.
- [x] **SE2: The "Sitzungen" tab**
  - `sessionsApi`, a `SessionsList.vue` in `components/profile`, the tab in `UserProfileView.vue` (`?tab=sessions`).
  - **Done when:** points 6 and 8 pass; S2 green.
- [x] **SE3: Cypress, docs and final verification**
  - A Cypress spec for the tab; the docs of point 10.
  - **Done when:** every box in section 2 is ticked except your manual check; S1–S4 green.

## 5. Workflow per milestone

1. **Tests first.**
2. **Implement.**
3. **Verify every "Done when" point.** If one fails, fix it and verify again.
4. **Review:** the `code-review` skill on the milestone's diff. Fix the findings.
5. **Log it** in SESSIONS_PROGRESS.md.
6. **Tick the checkbox.**
7. **Commit like a human:** `#165: <type>: <description>`, no trailers. Never push.

**Stop and ask** when a milestone hits a decision this file doesn't cover.

## Decisions log

- 2026-12-10: browser and OS only, shortened, no IP address (decided by you in #165).
- **D1 (mine, please check) The routes live under `/auth`, not `/users/me`.** The issue said `/users/me/sessions`. But the browser sends the session cookie only to `/api/auth`, and the list needs it to mark "dieses Gerät". Widening the cookie's path would weaken #149. So: `GET /auth/sessions` and `DELETE /auth/sessions/:id`, both behind the Bearer token.
- **D2 (mine) A stable session id.** The row id changes with every refresh, so a list opened a while ago would point at revoked rows. Each sign-in gets a `session_id` (UUID), and the rotation carries it, like the expiry. The API names sessions by it, and `DELETE` revokes the active row with it.
- **D3 (mine) What is stored as the device.** Only the short label, in a column `device` (the issue said `user_agent`), so the full user agent is never stored. A refresh takes the label of the current request if it can read one, so a browser update shows up; otherwise it keeps the old one. Unknown devices show "Unbekanntes Gerät".
- **D4 (mine) The current session.** The tab shows it as "Dieses Gerät" without a button; signing out here stays the logout in the menu. The backend still lets `DELETE` end it; the next refresh then fails and the app signs out.
- **D5 (mine, please check) A signed-out device keeps its access token.** The sign-out ends the refresh token at once, but an access token already issued stays valid until it expires, at most 15 minutes. Checking every request against the sessions would cost a query per request. The confirmation says so instead: "Eine dort offene Seite kann noch bis zu 15 Minuten weiterarbeiten." (review SE1)
