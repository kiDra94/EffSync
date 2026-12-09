# Sign-in Cookie Goals – EffSync

Issue #149, branch `149-sign-in-with-cookies` (from `development` at `c72de95`, which has the merged redesign #147). Analysis date: 2026-12-08.

This file plans the move of the sign-in tokens out of `localStorage`. It builds on G12 in [FOLLOW_UP_PLAN.md](FOLLOW_UP_PLAN.md). The earlier plans ([GOALS.md](GOALS.md) for #144, [FRONTEND_GOALS.md](FRONTEND_GOALS.md) for #147) and their logs stay unchanged. Progress is logged in [COOKIE_PROGRESS.md](COOKIE_PROGRESS.md), created in milestone CK1.

Status: **plan approved 2026-12-08, including the proposals C1–C5; implementation runs milestone by milestone.**

## Summary

Today the browser keeps both tokens in `localStorage`, where any script on the page can read them:
- `authToken`, the access token (JWT, 15 minutes)
- `refreshToken`, valid for 7 days

An XSS hole would let an attacker take the refresh token and stay signed in for a week. The Google sign-in also passes both tokens in the URL fragment.

After this work:
- **Refresh token:** it lives only in an `httpOnly` cookie, `effsync_rt`, that no script can read.
- **Access token:** it lives in memory (the auth store) and is still sent as a Bearer header. A reload gets a new one from `POST /auth/refresh`.
- **Browser storage:** nothing in `localStorage` or `sessionStorage`. The language before login moves to a readable cookie, `effsync_lang`.
- **CSRF:** cookies bring CSRF back for the two routes that read the cookie. `SameSite=Strict` and an `Origin` check close it.

Five milestones get there, and every commit keeps CI green:
1. **CK1:** the backend sets the cookie in addition to today's answer.
2. **CK2:** the frontend switches to the cookie, with the access token in memory. The Cypress commands and the screenshot script switch with it.
3. **CK3:** the last storage keys go (language, old theme keys, 2FA challenge), and a test proves storage stays empty.
4. **CK4:** the backend stops sending tokens in JSON and URLs, and drops the body route.
5. **CK5:** docs, thesis alignment and the final verification.

## 1. Analysis

### 1.1 What is in browser storage today

| Key | Where | Content | Becomes |
|---|---|---|---|
| `authToken` | `localStorage` | the access token | memory (auth store) |
| `refreshToken` | `localStorage` | the refresh token | `httpOnly` cookie `effsync_rt` |
| `userId`, `userRole` | `localStorage` | the signed-in user | the store, filled from `/users/profile` after the refresh |
| `language` | `localStorage` | the language before login (FE4, decision L2) | cookie `effsync_lang` (readable, no token) |
| `darkMode`, `theme` | `localStorage` | theme keys from before M25, read once by `takeLegacyTheme` | removed with their code |
| `twoFactorChallenge` | `sessionStorage` | the Google sign-in's 2FA challenge, on its way to the login page | memory (auth store) |

### 1.2 Code involved

**Backend** (`backend/src/contexts/identity-access/`):
- `presentation/auth.controller.ts`
  - `login`, `refresh`, `logout`, `change-password`: tokens in JSON, refresh and logout read the body (`RefreshTokenDto`)
  - `google/callback`: tokens in the URL fragment
- `presentation/two-factor.controller.ts`: `verify` returns both tokens
- `application/session.service.ts`: rotation and revocation, unchanged
- `app.setup.ts`: CORS with `credentials: true` (already set), Helmet, Swagger's text about CSRF

**Frontend** (`frontend/src/`):
- `api/httpClient.js`: reads the token, refreshes once for parallel 401s, handles another tab's rotation
- `api/socketAuth.js`, `composables/useChat.js`: socket token from `localStorage`
- `stores/authStore.js`: all keys, the dev mode, the Google sign-in, the password change
- `stores/settingsStore.js`: `language`, `takeLegacyTheme`
- `views/ResetPasswordView.vue`: the reset token in `localStorage`
- `views/AuthCallbackView.vue`, `views/LoginView.vue`: the 2FA challenge in `sessionStorage`
- `views/DashboardView.vue`, `components/tasks/TaskMembersList.vue`: read `userId`
- `router/guards.js`: decides on `isAuthenticated`, which after a reload has to wait for the refresh

**Tests and tools:**
- backend e2e: `session`, `api-auth-endpoints`, `password-change`, `password-reset`, `two-factor`, `auth`
- frontend unit: `httpClient`, `socketAuth`, `authStore`, `settingsStore`, the specs of the views above, `GeneralSettings`, `schoolStores`
- Cypress: `support/commands.js` (`cy.login`, `cy.loginAs`, `cy.visitAs`, `cy.cleanUpTask`) and `oauth-callback.cy.js`
- `frontend/scripts/screenshots.mjs` (Playwright storage state with `authToken`)

### 1.3 Thesis claims touched

| Claim | Text | Effect |
|---|---|---|
| T13 | CSRF protection is fully implemented (`03_…:155`, `:207-208`) | The evidence changes. Today it is "no cookies by design" (decision Q3 of #144). Afterwards it is `SameSite=Strict` plus the `Origin` check on the cookie routes, while all other routes stay cookie-free with Bearer only. Stays Implemented, with new tests. |
| T51 | Access token 15 min, refresh token 7 days (FA-03, NFA-06, UC-01b) | Unchanged lifetimes. The tests move to the cookie. |
| T123 | API tests for login and logout (`08_…:110-138`) | Logout now clears the cookie; the tests move. |
| T49, UC-01b | Login with username or e-mail; 2FA | Must keep working; existing tests stay green. |

The thesis says nothing about where the browser keeps the tokens, so the change contradicts no claim.

### 1.4 Risks found

- **Rotation across tabs.**
  - Today, tabs share `localStorage` and notice another tab's rotation.
  - With the cookie, two tabs that refresh at the same moment send the same cookie, and the second one gets 401. That would log it out.
  - Fix (decision C3): the refresh runs under a Web Lock shared by all tabs.
- **Every reload rotates the token.** That breaks two tools that reuse a saved session:
  - Cypress `cy.session` caches the first cookie, which the first page load already replaces.
  - The screenshot script's storage state has the same problem.
  - Logging in again each time doesn't work either, because the login allows 3 attempts a minute.
  - Fix: decision C4.
- **Google sign-in with `SameSite=Strict`.**
  - The cookie is set on the response to Google's redirect.
  - Browsers store `Strict` cookies from a top-level navigation and send them on later same-site requests, so the frontend's `POST /auth/refresh` carries the cookie.
  - CI can't run a real Google sign-in. You need to check it once by hand (CK5).

## 2. Definition of done

- [x] After login, reload and logout, `localStorage` and `sessionStorage` hold nothing. A unit test and a Cypress spec check this.
- [x] A reload keeps the user signed in through the cookie (unit test and Cypress).
- [x] Logout ends the session; afterwards `/auth/refresh` fails with 401 (backend e2e).
- [x] A refresh or logout from a foreign or missing `Origin` is refused with 403 (backend e2e).
- [x] The cookie has these flags: `HttpOnly`, `SameSite=Strict`, `Path=/api/auth`, `Max-Age` of 7 days, and `Secure` in production (backend e2e).
- [x] No answer contains the refresh token: neither JSON nor a redirect URL (backend e2e).
- [ ] 2FA, the Google sign-in (callback tested in e2e and checked once by hand), the password reset and the password change still work.
- [x] An expired access token is refreshed exactly once for parallel requests, also across two tabs (unit tests).
- [x] CI is green:
  - backend lint, build, unit and e2e tests
  - frontend lint, knip, `check:size`, `check:colors`, `check:i18n`, `test:coverage` and build
  - all Cypress specs, including the accessibility spec
  - run locally with `act`, since nothing is pushed
- [x] `THESIS_ALIGNMENT.md`: T13, T51 and T123 name the new tests and the new evidence.
- [x] The section "Authentication and CSRF" describes the cookie solution in `README.md` and `README.de.md`, and the screenshot section describes the new script login in `frontend/README.md` and `frontend/README.de.md`. The Swagger text in `app.setup.ts` matches.
- [x] G12 in `FOLLOW_UP_PLAN.md` is marked done.

## 3. Constraints

1. **The thesis in `thesis/` is the source of truth and read-only.**
2. **Always ask, never assume.** A decision this file doesn't cover goes to you and into the Decisions log.
3. **Never push.** Commit locally only; no PRs, no `git push`, until you say so.
4. **Commit like a human.**
   - Format: `#149: <type>: <description>`, types feat, fix, refactor, test, docs, chore.
   - Optionally a few short bullet lines.
   - No `Co-Authored-By` or `Claude-Session` trailers.
5. **English** for code, comments, docs, commits and this file. UI texts stay in `de.json` and `en.json`; backend messages stay German (L4).
6. **Scope.**
   - Auth routes and their callers only.
   - No schema change: the `refresh_tokens` table stays as it is, and G7 is a separate issue (P3).
   - Other routes keep Bearer auth only; the cookie is never accepted as authentication for them.
7. **Dependencies.** New dependencies, only these:
   - `cookie-parser` and `@types/cookie-parser` (backend)
   - nothing in the frontend
8. **Databases.** Tests and screenshots run only on the disposable test database (`backend/docker-compose.test.yml`, port 5433; decision T1 of #147 allows `migrate reset` there). Never on the dev DB.
9. **The rules from #147 still hold:**
   - one axios instance
   - views reach the API only through stores (ESLint)
   - no `.vue` file over 800 lines
   - no color literals
   - every UI text in both languages

## 4. Milestones

### Standard checks

Every milestone ends with the checks that apply to the code it touched:

- **S1 Backend:** `npm run lint` (0 errors), `npm run build`, `npm test`, and `npm run test:e2e` against the test database.
- **S2 Frontend:** `npm run lint` (0 errors), `npm run knip`, `npm run check:size`, `npm run check:colors`, `npm run check:i18n`, `npm run test:coverage` (thresholds unchanged or higher), and `npm run build`.
- **S3 Cypress:** all specs against the backend on the seeded test database (backend with `.env.test` on port 3001).
- **S4 Storage audit:** `grep -rnE "localStorage|sessionStorage" frontend/src --include=*.js --include=*.vue | grep -v '\.spec\.'`.
  - The count goes into COOKIE_PROGRESS.md.
  - It may only shrink, and must be 0 from CK3 on.
- **S5 CI:** the touched jobs of `.github/workflows/ci.yml`, run locally with `act`.
- **S6 Thesis:** T13, T49, T51, T123 and UC-01b are still Implemented, each pinned by a named test.

### Milestones

- [x] **CK1: Backend sets the cookie (additive)**
  - Why: T51, T13. The frontend keeps working unchanged, so CI stays green.
  - Steps:
    1. Add `cookie-parser` and register it in `configureApp` (`app.setup.ts`), so the e2e app has it too.
    2. Add a small helper in `presentation/security/` (e.g. `refresh-cookie.ts`) that sets and clears `effsync_rt` with the flags from decision C1.
    3. Set the cookie on every route that starts a session: `login`, `2fa/verify`, `change-password` and the Google callback. The JSON answer and the fragment still carry the tokens for now.
    4. `POST /auth/refresh` and `POST /auth/logout`:
       - Take the token from the cookie first, then from the body.
       - When the cookie is used, the `Origin` must equal `FRONTEND_URL`, else 403 (decision C2).
       - Refresh sets the rotated cookie.
       - Logout clears the cookie, even when the token is already revoked.
       - Without a token: 401, as today.
  - Tests first, in `backend/test/session.e2e-spec.ts`, plus a new `backend/test/refresh-cookie.e2e-spec.ts` if that reads better:
    - the cookie and its flags after login, 2FA verify, password change and the Google callback (the callback through the guard mock the existing tests use)
    - rotation through the cookie, where the old cookie gets 401
    - logout clears the cookie, and the next refresh gets 401
    - a foreign or missing `Origin` gets 403
    - `Secure` only with `NODE_ENV=production`
  - Done when: S1, S5 (`backend-tests`) and S6 pass, and COOKIE_PROGRESS.md exists with a first entry and the S4 baseline.

- [x] **CK2: Frontend uses the cookie, access token in memory**
  - Why: the issue's frontend part; acceptance "a reload keeps the user signed in" and "refreshed exactly once for parallel requests".
  - Steps:
    1. **`httpClient.js`:**
       - Send cookies with every request (`withCredentials: true`).
       - Take the token from the auth store, not from storage.
       - `refreshSession()` posts without a body, inside `navigator.locks.request('effsync-refresh', …)` (decision C3). Without Web Locks support, a plain call.
       - The "another tab rotated the token" branch goes away.
    2. **`authStore.js`:**
       - `token`, `userId` and `userRole` live only in refs.
       - New `restoreSession()`: refresh, then `loadUser()`. It runs once per page load; parallel callers share it. Without a valid cookie, nothing happens and the user stays signed out.
       - `logout()` calls `/auth/logout` without a body and clears the refs.
       - `changePassword` and `completeTwoFactorLogin` keep the access token only.
       - The dev mode keeps its token in memory.
    3. **`router/guards.js`:** before the first decision, await `authStore.restoreSession()`. The guard tests cover a reload with and without a valid cookie.
    4. **Google sign-in:** `AuthCallbackView` ignores tokens in the fragment and completes the sign-in through `restoreSession()` (the cookie was set in CK1). `completeGoogleSignIn` becomes that call.
    5. **Sockets and views:**
       - `socketAuth.js` and `useChat.js` take the token from the store.
       - `DashboardView` and `TaskMembersList` read `userId` from the store.
       - `ResetPasswordView` keeps the reset token in the store's memory only.
    6. **Cypress (decision C4):**
       - `cy.login` signs in through the API with an `Origin` header, so the browser keeps the cookie.
       - `cy.loginAs` restores the newest cookie of the role, saved by `cy.task` after each test. It signs in again only when that cookie is refused.
       - `cy.visitAs` stubs `POST /auth/refresh` instead of writing `localStorage`.
       - `cy.cleanUpTask` gets the token through a refresh.
       - `oauth-callback.cy.js` follows the new callback.
    7. **`scripts/screenshots.mjs`:** one login per role through the API. Each page gets a fresh session from the saved newest cookie, and the script stores the rotated cookie again after each page.
  - Tests first:
    - `httpClient.spec.js`:
      - no storage access
      - one refresh for parallel 401s
      - two simulated tabs share one lock
      - a refused refresh logs out
    - `authStore.spec.js`:
      - `restoreSession` with and without a cookie
      - login and logout leave storage empty
    - `guards.spec.js`: a reload waits for the refresh
    - `socketAuth.spec.js` and the view specs: the token and `userId` come from the store
  - Done when: S2, S3, S4 (count lower than CK1's) and S5 (`frontend-tests`, and the Cypress job) pass, and a manual check in the browser passes: sign in, reload, still signed in; logout, back, signed out.

- [x] **CK3: No browser storage left**
  - Why: the issue's goal "the app stores nothing in `localStorage`".
  - Steps:
    1. The language before login moves to the cookie `effsync_lang` (decision C5), written and read in `settingsStore.js`. After login, the server setting wins, as before (L2).
    2. `takeLegacyTheme` and `LEGACY_KEYS` go away.
    3. The Google sign-in's 2FA challenge moves from `sessionStorage` into the auth store (`AuthCallbackView` → `LoginView`, the same page load).
  - Tests first:
    - `settingsStore.spec.js`: language from and into the cookie; no storage access
    - `LoginView.spec.js` and `AuthCallbackView.spec.js`: the challenge passes through the store
    - a new Cypress spec `session-storage.cy.js` against the real backend:
      1. sign in
      2. reload: still signed in, and `localStorage` and `sessionStorage` are empty
      3. log out: still empty
      4. a reload stays on the login page
  - Done when: S2, S3, S4 (count 0) and S5 pass.

- [x] **CK4: Backend stops sending tokens in answers and URLs**
  - Why: the issue's backend part; decision P2 (no transition release).
  - Steps:
    1. `login`, `2fa/verify` and `change-password` return the access token and the user, without `refreshToken`.
    2. The Google callback redirects to `/auth-callback` without tokens, and with `#challenge=…` only when 2FA is on.
    3. `refresh` and `logout` read only the cookie. `RefreshTokenDto` is deleted, and a body is ignored (the routes take none).
    4. Swagger: the summaries of the touched routes and the bearer description in `app.setup.ts` describe the cookie.
    5. A data-only Prisma migration revokes every active refresh token (decision P4), so the copies in old browsers' `localStorage` are useless from the deploy on.
  - Tests first:
    - every e2e spec that used `refreshToken` from the body switches to the cookie
    - new: no answer and no redirect contains a refresh token
    - new: the refresh body is ignored or rejected
    - the migration revokes active tokens and leaves revoked ones as they are
  - Done when: S1, S3 (the frontend against the new backend), S5 (`backend-tests` and the frontend jobs) and S6 pass.

- [ ] **CK5: Docs, thesis and final verification**
  - Why: the Definition of done.
  - Steps:
    1. `README.md` and `README.de.md`, section "Authentication and CSRF":
       - the cookie, its flags and the `Origin` check
       - why the other routes stay Bearer-only
       - the production requirement that frontend and API run on one domain (P1)
       - the language cookie, which is functional and needs no consent
    2. The screenshot and Cypress notes in `frontend/README.md` and `frontend/README.de.md`.
    3. `THESIS_ALIGNMENT.md`: T13 (new evidence, decision C2), T51 and T123 point to the new tests.
    4. `FOLLOW_UP_PLAN.md`: G12 marked done with the commit hashes.
    5. Full verification: S1–S6. The `security-review` skill over the branch diff (`git diff development`), with findings fixed.
    6. Ask you for the manual Google sign-in check (with and without 2FA), since CI can't run it.
  - Done when every box in section 2 is ticked and the evidence is in COOKIE_PROGRESS.md.

**Order:** CK1 → CK2 → CK3 → CK4 → CK5.

## 5. Workflow per milestone

Run with the `loop` skill, one milestone after the other:

1. **Tests first.** New tests fail before the change, or are characterization tests of behavior that must stay.
2. **Implement** the steps.
3. **Verify every "Done when" point**, including the standard checks. If one fails, fix it and verify again, looping until all are met.
4. **Review:** run the `code-review` skill on the milestone's diff. Fix the findings in the same milestone, or as a small `#149: fix: …` commit after it.
5. **Log it** in COOKIE_PROGRESS.md:
   - the date and milestone
   - Done, with commit hashes
   - Verified, with the commands and numbers
   - Learned
   - Failed or open
6. **Tick the checkbox** in this file.
7. **Commit like a human:** `#149: <type>: <description>`, with no trailers. Never push.
8. **Next milestone.**

**Stop and ask** in any of these cases (the answer goes into the Decisions log first):
- a milestone hits a decision this file doesn't cover
- a "Done when" can't be met
- a test shows behavior that contradicts the thesis

## Decisions log

- **D0 Issue and branch** (2026-12-08): issue #149 on the new branch `149-sign-in-with-cookies`, created from `development` (`c72de95`) after pulling `main` and `development`. The merged branch `147-frontend-redesign` was deleted locally; its remote branch had already been deleted.
- **P1 Production setup** (2026-12-08): frontend and API run on one domain behind the reverse proxy from the README (the frontend's default `API_URL` is `/api` on its own origin).
  - The cookie gets no `Domain` attribute.
  - `SameSite=Strict`.
  - An `api.` subdomain is not supported or documented.
- **P2 No transition** (2026-12-08):
  - The body route for `/auth/refresh` and `/auth/logout` goes away in CK4 and is never released alongside the cookie.
  - Anyone signed in before the update signs in once more.
  - The frontend doesn't exchange an old `localStorage` token.
- **P3 G7 separately** (2026-12-08): sessions with devices (G7) get their own issue after #149. No schema change here.
- **P4 Old tokens in browsers** (2026-12-09, asked during CK3): browsers that used the app before #149 still hold `refreshToken` (and the other old keys) in `localStorage`. With a curl request such a token would still work as a cookie until it expires. CK4 adds a data-only migration that revokes every active refresh token at the deploy; everyone signs in again (as P2 already expects). The app doesn't clean up the old entries, so the S4 count stays 0.
- **C1 Cookie** (approved 2026-12-08): name `effsync_rt`, with these attributes:
  - `HttpOnly`
  - `SameSite=Strict`
  - `Path=/api/auth`, so it goes only to the auth routes
  - `Max-Age` of 7 days (from `REFRESH_TOKEN_TTL_MS`)
  - `Secure` when `NODE_ENV=production`
  - no `Domain` (P1)
- **C2 CSRF on the cookie routes** (approved 2026-12-08):
  - `POST /auth/refresh` and `POST /auth/logout` require `Origin` to equal `FRONTEND_URL`. A foreign or missing `Origin` gets 403.
  - Browsers always send `Origin` on a `POST` from script.
  - Together with `SameSite=Strict`, this is the CSRF protection for T13.
  - All other routes ignore the cookie (Bearer only), so their protection by design stays.
- **C6 Login CSRF** (2026-12-09, found by the security review in CK5):
  - Since the login sets the session cookie, another site could POST a plain form to `/auth/login` with the attacker's credentials, and the victim's browser would keep the attacker's session.
  - The routes that set the cookie (`login`, `2fa/verify`, `change-password`) refuse a request whose `Origin` is not `FRONTEND_URL` (403).
  - A request without `Origin` passes: browsers send it with every POST, and a client without a browser (curl, the e2e tests) can't be made to act for a user.
  - `refresh` and `logout` keep the strict check of C2 (`Origin` required).
  - The Google callback is reached by Google's redirect and has no frontend `Origin`; it stays as it was.
- **C3 Refresh across tabs** (approved 2026-12-08): `refreshSession()` runs under the Web Lock `effsync-refresh`, so only one tab rotates at a time. A tab waiting behind it then sends the already rotated cookie. Supported in Chrome, Edge and Firefox (NFA-15). Without Web Locks, a plain call.
- **C4 Saved sessions in tests** (approved 2026-12-08): every page load rotates the cookie, so Cypress and the screenshot script keep the newest cookie per role (`cy.task` and an in-script map) instead of a fixed `cy.session` or storage state. This stays within the login's 3-a-minute limit without a backend change.
- **C5 Language cookie** (approved 2026-12-08): `effsync_lang` with these attributes:
  - readable by script
  - `Path=/`
  - `SameSite=Lax`
  - `Max-Age` of one year
  - values `de` or `en`

  It is only read before login, and after login the server setting wins (L2). It is functional and needs no consent. The app has no privacy page; the README notes the cookie (CK5).

## Open questions

- None.
