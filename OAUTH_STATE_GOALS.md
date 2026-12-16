# OAuth State Goals – EffSync

Issue #152, branch `152-oauth-state-google-sign-in` (from `development` at `c7d2da6`, which has the merged sign-in cookie #149). Analysis date: 2026-12-09.

This file plans the OAuth `state` check for the Google sign-in. It builds on G14 in [FOLLOW_UP_PLAN.md](FOLLOW_UP_PLAN.md). The earlier plans ([GOALS.md](GOALS.md), [FRONTEND_GOALS.md](FRONTEND_GOALS.md), [COOKIE_GOALS.md](COOKIE_GOALS.md)) and their logs stay unchanged. Progress is logged in [OAUTH_STATE_PROGRESS.md](OAUTH_STATE_PROGRESS.md), created in milestone OS1.

Status: **plan approved 2026-12-09, including the proposals C1–C3; implementation runs milestone by milestone.**

## Summary

The Google sign-in sends no `state` of its own to Google, and the callback checks none. An attacker can:
1. start a Google sign-in with their own account,
2. stop at `/api/auth/google/callback?code=…`,
3. send a victim to that URL.

The callback then sets the attacker's session cookie `effsync_rt` in the victim's browser (login CSRF). Whatever the victim uploads or writes afterwards lands in the attacker's account. #149 (decision C6) closed this for the password login, the 2FA step and the password change, but not for the callback.

After this work:
- **State:** each Google start (`/auth/google` and `/auth/google/reset-password`) makes a random `state` and keeps it in a short-lived httpOnly cookie, `effsync_oauth`. The callback compares it with the `state` that Google sends back, before the code is exchanged.
- **Mode:** whether the flow is a sign-in or a password reset comes from that cookie, no longer from the URL.
- **Failure:** a missing or wrong `state` sets no session cookie and redirects to `/login?error=google`.

Three milestones get there, and every commit keeps CI green:
1. **OS1:** the `state` cookie at the start, the check in the callback, and the mode from the cookie.
2. **OS2:** every failed Google callback goes back to the login page, not to a JSON 401 (proposal C3).
3. **OS3:** docs, thesis alignment, the final verification and your manual check.

## 1. Analysis

### 1.1 How the Google sign-in works today

| Step | Route | Code |
|---|---|---|
| Start, sign-in | `GET /api/auth/google` | `GoogleAuthGuard` (passport `google`) redirects to Google without a `state` |
| Start, reset | `GET /api/auth/google/reset-password` | `GoogleResetAuthGuard` sends the fixed `state=reset-password` |
| Callback | `GET /api/auth/google/callback` | `GoogleAuthGuard` exchanges the code; the controller reads `req.query.state` |

The callback has three branches (`auth.controller.ts:172-206`):
- `state === "reset-password"`: reset token in the fragment of `/reset-password`
- 2FA on: challenge in the fragment of `/auth-callback`, the session cookie cleared
- otherwise: session cookie `effsync_rt`, redirect to `/auth-callback`

The frontend starts the flow with a top-level navigation: `LoginView.vue:96` and `ForgotPasswordView.vue:35`.

### 1.2 Code involved

- **Backend:**
  - `presentation/security/google-auth.guard.ts`, `google-reset-auth.guard.ts`
  - `presentation/auth.controller.ts` (the three Google routes)
  - `infrastructure/security/google.strategy.ts` (unchanged)
  - new: `presentation/security/oauth-state.ts` (the cookie and the comparison), a guard for the callback and an exception filter
- **Tests:**
  - `test/auth.e2e-spec.ts` (the callback test needs a valid `state` from now on)
  - `test/password-reset.e2e-spec.ts` (the Google reset path, if it goes through the callback)
  - new: `test/oauth-state.e2e-spec.ts`, unit tests for the helper
- **Frontend:** nothing expected. The login page already shows the error for `?error=google` (`LoginView.vue:40`).

### 1.3 Thesis claims touched

- **T13** (CSRF protection): the Google exception named in #149 goes away.
- **T49** and **UC-01b**: the Google sign-in and its 2FA step must keep working.

### 1.4 Risks found

- **R1 The reset path has the same hole.** Since `state=reset-password` is a fixed value in the URL, an attacker can also send a victim a callback URL with their own code and `state=reset-password`. The victim then sets a new password for the attacker's account. That's low impact, but the same fix closes it: the mode comes from the cookie, which only our start route sets.
- **R2 A cancel at Google shows JSON.** If the user cancels on Google's page, Google calls the callback with `?error=access_denied`. Passport fails, and the browser shows a JSON 401 instead of the login page. This is older than #152; proposal C3 fixes it in OS2.
- **R3 The e2e tests replace `GoogleAuthGuard`.** `auth.e2e-spec.ts` overrides the guard, so a check inside it would never run in the tests. That's why the `state` check is its own guard, in front of `GoogleAuthGuard` (proposal C2).
- **R4 Two sign-ins in parallel.** If someone starts the Google sign-in in two tabs, the second start replaces the first tab's cookie, and the first tab's callback fails with `?error=google`. Signing in again works. The same happens when a sign-in stays at Google for more than the cookie's 10 minutes. Accepted (confirmed again by the OS2 review).

## 2. Definition of done

- [x] A callback without a `state`, with a wrong one, or without the `state` cookie sets no `effsync_rt` and redirects to `/login?error=google` (backend e2e).
- [x] The check runs before the code exchange: with a wrong `state` the Google guard is never reached (backend e2e).
- [x] `GET /auth/google` and `GET /auth/google/reset-password` set the `state` cookie and send the same `state` to Google (backend e2e with the real guard).
- [x] The cookie has these flags: `HttpOnly`, `SameSite=Lax`, `Path=/api/auth/google`, `Max-Age` 10 minutes, `Secure` in production. A matching callback clears it; a wrong `state` leaves it, so a forged link can't cancel a running sign-in (backend e2e, OS1 review).
- [x] The mode comes only from the cookie: `?state=reset-password` from an attacker's URL doesn't start a reset (backend e2e).
- [x] Sign-in, 2FA and the reset path still work with a valid `state` (backend e2e, and your manual check).
- [x] (OS2, if C3 is approved) A cancel at Google and a failed code exchange redirect to `/login?error=google` instead of answering 401 (backend e2e).
- [x] CI is green: backend lint, build, unit and e2e tests; the frontend jobs and Cypress, run locally with `act`.
- [x] `THESIS_ALIGNMENT.md`: T13 names the new tests; the Google exception is gone.
- [x] `README.md` and `README.de.md` ("Authentication and CSRF") describe the `state` check; `documents/GOOGLE_OAUTH_SETUP.md` is checked.
- [x] G14 in `FOLLOW_UP_PLAN.md` is marked done.

## 3. Constraints

1. **The thesis in `thesis/` is the source of truth and read-only.**
2. **Always ask, never assume.** A decision this file doesn't cover goes to you and into the Decisions log.
3. **Never push.** Commit locally only, until you say so.
4. **Commit like a human:** `#152: <type>: <description>`, optionally a few short bullet lines, no `Co-Authored-By` or `Claude-Session` trailers.
5. **English** for code, comments, docs, commits and this file. Backend messages stay German (L4).
6. **Scope:** the three Google routes and their tests. No schema change, no new dependency (Node's `crypto` is enough), no frontend change unless a test shows a need.
7. **Databases:** tests only on the disposable test database (port 5433). Never on the dev DB.

## 4. Milestones

### Standard checks

- **S1 Backend:** `npm run lint` (0 errors), `npm run build`, `npm test`, and `npm run test:e2e` against the test database.
- **S2 Frontend:** only if frontend code changes: `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `test:coverage`, `build`.
- **S3 Cypress:** all specs against the backend on the seeded test database (`.env.test`, port 3001).
- **S5 CI:** the touched jobs of `.github/workflows/ci.yml`, run locally with `act`.
- **S6 Thesis:** T13, T49 and UC-01b are still Implemented, each pinned by a named test.

### Milestones

- [x] **OS1: The `state` cookie and its check**
  - Why: closes the login CSRF through the callback (G14) and R1.
  - Tests first:
    - unit: the helper makes a random `state` (32 bytes, base64url), sets and reads the cookie, compares in constant time, and refuses a missing or malformed value
    - e2e (`oauth-state.e2e-spec.ts`): the start routes set the cookie and redirect to Google with the same `state`; the callback refuses a missing or wrong `state` or a missing cookie; `?state=reset-password` without a matching cookie starts no reset
    - `auth.e2e-spec.ts`: the existing callback test sends a valid `state` and cookie
  - Steps:
    1. `oauth-state.ts`: `startOAuthState(res, mode)` sets `effsync_oauth` and returns the `state`; `takeOAuthState(req, res)` clears the cookie, compares, and returns the mode or throws.
    2. `GoogleAuthGuard` and `GoogleResetAuthGuard`: `getAuthenticateOptions` calls `startOAuthState` with the mode `signin` or `reset` and passes the `state` to passport.
    3. A new `GoogleStateGuard` runs before `GoogleAuthGuard` on the callback (`@UseGuards(GoogleStateGuard, GoogleAuthGuard)`) and puts the mode on the request.
    4. The controller reads the mode from the request, not from `req.query.state`.
    5. A failed check throws an exception that a filter on the callback turns into a redirect to `/login?error=google`.
  - Done when: S1, S3, S6, and the e2e tests above pass.

- [x] **OS2: Every failed callback goes to the login page** (only if C3 is approved)
  - Why: R2. A cancel at Google or an expired code shows JSON today.
  - Tests first: e2e for `?error=access_denied` and for a failing code exchange (guard throws), both redirect to `/login?error=google` and set no cookie.
  - Steps: the filter from OS1 also catches the `UnauthorizedException` from `GoogleAuthGuard` on the callback and logs it (Nest `Logger`, no token in the log). The two 409 conflicts go to `?error=google-account` with their own message on the login page (decision C4).
  - Done when: S1, S2, S3, S6 pass.

- [x] **OS3: Docs, thesis and final verification**
  - Steps:
    1. `README.md` and `README.de.md`, "Authentication and CSRF": the `state` check, the exception sentence for Google removed.
    2. `documents/GOOGLE_OAUTH_SETUP.md`: checked; the callback URL stays the same.
    3. `THESIS_ALIGNMENT.md`: T13.
    4. `FOLLOW_UP_PLAN.md`: G14 marked done with the commit hashes.
    5. Full verification S1–S6 and `act`; the `security-review` skill over `git diff development`, with findings fixed.
    6. Ask you for the manual Google check: sign-in with and without 2FA, the reset path, and a cancel at Google.
  - Done when every box in section 2 is ticked and the evidence is in OAUTH_STATE_PROGRESS.md.

## 5. Workflow per milestone

Run with the `loop` skill, one milestone after the other:

1. **Tests first.** New tests fail before the change, or are characterization tests of behavior that must stay.
2. **Implement** the steps.
3. **Verify every "Done when" point**, including the standard checks. If one fails, fix it and verify again.
4. **Review:** the `code-review` skill on the milestone's diff. Fix the findings in the same milestone, or as a small `#152: fix: …` commit after it.
5. **Log it** in OAUTH_STATE_PROGRESS.md: date and milestone, Done (commit hashes), Verified (commands and numbers), Learned, Failed or open.
6. **Tick the checkbox** in this file.
7. **Commit like a human:** `#152: <type>: <description>`, no trailers. Never push.
8. **Next milestone.**

**Stop and ask** when a milestone hits a decision this file doesn't cover, a "Done when" can't be met, or a test contradicts the thesis.

## Proposals (approved 2026-12-09)

- **C1 State in a cookie, not passport's session store.** Passport's `state: true` needs `express-session`, which the API doesn't have (it stays stateless apart from `refresh_tokens`). A signed or random value in a short-lived httpOnly cookie is the usual way for stateless APIs and needs no new dependency.
  - The cookie: `effsync_oauth`, `HttpOnly`, `SameSite=Lax` (the redirect back from Google is a cross-site top-level navigation, so `Strict` wouldn't be sent), `Path=/api/auth/google`, `Max-Age` 10 minutes, `Secure` in production.
  - The value: the random `state` and the mode (`signin` or `reset`).
- **C2 Own guard in front of passport.** The check is a `GoogleStateGuard` that runs before `GoogleAuthGuard`, not passport's `store` option. So the code is never exchanged for a wrong `state`, and the e2e tests, which replace `GoogleAuthGuard`, still run the check (R3).
- **C3 Failed callbacks go to the login page** (OS2). Any failure on the callback (wrong `state`, cancel at Google, failed code exchange) redirects to `/login?error=google` instead of a JSON 401. The reset path's failure goes there too, since the login page already shows the message.

## Decisions log

- **D0 Issue and branch** (2026-12-09): issue #152 on the new branch `152-oauth-state-google-sign-in`, created from `development` (`c7d2da6`) after pulling `development`. The merged branch `149-sign-in-with-cookies` was deleted locally; GitHub had already deleted the remote branch.

- **C4 Own message for the account conflicts** (2026-12-09, asked during OS2): the two 409 cases of the Google sign-in ("Dieses Konto ist mit einem anderen Google-Konto verknüpft", "Diese E-Mail-Adresse gehört bereits zu einem Konto") redirect to `/login?error=google-account`. The login page shows its own text in German and English that trying again won't help: sign in with username and password, or ask the administrator. Every other failure stays `?error=google`. This adds a small frontend change to OS2 (S2 applies).

## Open questions

None.
