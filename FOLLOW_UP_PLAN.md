# Follow-up plan after the frontend redesign (#147)

The redesign is done: FE1–FE17 and every box of its definition of done are ticked (FRONTEND_GOALS.md, FRONTEND_PROGRESS.md). This file collects what the redesign left open and proposes how to close each gap properly. Gaps that need a backend change are proposals only: ground rule 5 of FRONTEND_GOALS.md still applies, so each one waits for your approval and goes into the Decisions log first.

The small frontend-only rough edges are fixed already (part 1). Part 2 is the plan for the rest.

## 1. Fixed (frontend only)

| Rough edge | Fix |
|---|---|
| Documents could not be sorted or filtered | The documents page has a search, filters for the task and the grade state, and a sort order. Everything happens in the browser on the loaded list; no API change. |
| The admin cards showed technical permission names (`manage_users`) | The cards and the system configuration show each permission's description ("Benutzer verwalten"), with the technical name small beside it. |
| The system configuration loaded roles and permissions a second time | It takes them from the administration page, which loads them once, and reports its saves back. |
| At 320 px the task panel's tab labels broke inside a word ("Teilaufgabe n 1") | Below 400 px the four tabs sit in two rows of two, each label on one line. |
| The WCAG check ran only locally (the screenshot script needs a backend), so CI wouldn't catch a new violation (issue #47) | `cypress/e2e/accessibility.cy.js` runs in the CI job `frontend-e2e`: every route, light and dark on a laptop and light on a phone, axe-core with the WCAG 2.0/2.1 A and AA rules. 87 checks, about 3 minutes. |
| New group members appeared in the chat header only after a refresh | Creating a group adds its members through `POST /chat-rooms/:id/members` and waits for each answer before the room list reloads. The route already notifies the added members (`room:new`); the socket invite before it didn't wait. The backend's socket handler `invite:room` is now unused by the frontend; removing it is a small backend clean-up for G-items below. |

## 2. Plan for the remaining gaps

Effort: **S** about half a day, **M** one to two days, **L** three days or more, each including tests.

### G1 Chat read tracking (F12) — backend, M

**Done in #160** (branch `160-read-tracking-in-the-chat`, commits `a484836` and `50214c1`; plan in [READ_TRACKING_GOALS.md](READ_TRACKING_GOALS.md), log in [READ_TRACKING_PROGRESS.md](READ_TRACKING_PROGRESS.md)). Decided:
- the read marker is `last_read_message_id`, not `last_read_at`, so there are no clock questions (P1)
- the deploy starts every active membership as read (P2)
- "Gelesen" in direct chats only; the API sends no read markers for groups (P3)
- the chat reads a room on opening, then at most every 3 s, only up to what it showed and only while the tab is visible (P4)
- after the manual check: reading a room also reads its chat notifications, so the bell and the sidebar's chat badge follow (`notifications.chat_room_id`, `chat_message_id`)

**Problem.** Unread counts live in the browser session only (decision K11): a reload or a second device shows everything as read, and there is no "gelesen" receipt.

**Design.**
- Schema: add `last_read_at TIMESTAMP NULL` to `chat_room_users`. It sits on the membership, so leaving and rejoining starts fresh.
- API:
  - `POST /chat-rooms/:id/read` sets `last_read_at = now()` for the requester's active membership.
  - `GET /chat-rooms` adds `unread_count` per room: the room's messages after `last_read_at` that aren't the requester's own.
  - One grouped query; no N+1.
- Realtime: after `read`, emit `room:read { roomId, userId, at }` to the room's channel, so the other members' "gelesen" marks update.
- Frontend:
  - `chatStore.unreadByRoom` starts from `unread_count` instead of 0.
  - Opening a room and every message seen while it is open calls `read`, debounced to one call per few seconds.
  - In a direct chat, the own last message shows "gelesen" once the other person's `last_read_at` is past it.
- Tests:
  - e2e: counts after send, read and rejoin; only own memberships.
  - unit: debounce, socket update.
  - Cypress: badge after a reload.

**Decision needed.** "Gelesen" in group rooms too (per member), or direct chats only? Proposal: direct chats only; a group shows nothing, which avoids the privacy question of who read what.

### G2 Comment mails and the e-mail digest (F13) — backend, M (comments S, digest M)

**Done in #161** (branch `161-comment-mails-and-the-e-mail-digest`, commits `49e6659`, `d3d760c` and the CM3 commit; plan in [COMMENT_MAILS_GOALS.md](COMMENT_MAILS_GOALS.md), log in [COMMENT_MAILS_PROGRESS.md](COMMENT_MAILS_PROGRESS.md)). Decided:
- comment mails and old digest opt-ins start off for everyone, as both options were hidden since K16 (P1, extended in the CM3 review)
- a comment creates a `task_comment` notification, which the digest reads (P2)
- "monthly" is dropped; stored values became weekly (P3)
- the digest at 07:00 Vienna time, daily or on Mondays, over the unread notifications since the last one; a chat room as one line with its number of messages (P4, P5)
- with the digest on, comments come only in it; nobody gets a comment mail and a mention mail for the same comment (P6)
- development can send to Mailpit with `DEV_SMTP_HOST` (P7)

### G3 Lesson editor — frontend, M

**Done in #156** (branch `156-edit-lessons-in-the-timetable`, commits `6ece08c` and `ac6a145`; plan in [LESSON_EDITOR_GOALS.md](LESSON_EDITOR_GOALS.md), log in [LESSON_EDITOR_PROGRESS.md](LESSON_EDITOR_PROGRESS.md)). Decided:
- the API refuses an overlapping lesson of the same timetable (same weekday, overlapping times or the same number) with 409, and invalid lessons with 400; check and write run under the timetable's lock (P1)
- "+ Stunde" per day instead of an empty hour, as the grid is a list per day (P2)
- the teachers come from `GET /classes/assignable`, not `GET /users`, since writing lessons needs `manage_classes`, not `manage_users` (P3)
- weekday, number, start and end are required in the form; subject, room and teacher optional (P4)
- edit mode for the page's managers; the timetable reloads after a write (P5)

The text below is the original plan.

**Problem.** Lessons can only be entered through the API; a timetable without lessons says so.

**Design.**
- The API is complete already: `POST/GET/PATCH/DELETE /lesson-slots` (admin).
- Add an "Stunden bearbeiten" mode to the timetable detail (`SchedulesView`, `ScheduleWeekGrid`):
  - Click an empty hour to add.
  - Click a lesson to edit or delete, in a `UiDialog` with weekday, lesson number, start and end, subject, room and teacher.
  - Overlapping lessons of the same class are refused in the form.
- Teachers for the select come from `GET /users` filtered by the role Teacher (the editor is admin only, so `manage_users` holds).
- **Tests:** component tests of the dialog and the grid's add/edit/delete; Cypress for one lesson end to end.
- **Depends on** G4 for showing the teacher in the grid afterwards.

### G4 Teachers in the week grid — backend, S

**Done in #153** (branch `153-teachers-week-grid-document-filter-roles`, commit `556dd0f`; plan in [TEACHER_DOCS_ROLES_GOALS.md](TEACHER_DOCS_ROLES_GOALS.md), log in [TEACHER_DOCS_ROLES_PROGRESS.md](TEACHER_DOCS_ROLES_PROGRESS.md)). Decided:
- `teacher_name` on the slots of `/lesson-slots/mine` and of every schedule read, since the week grid reads the list `GET /schedules`, not the detail (P1)
- shown in the week grid, the "Heute" panel and the calendar; a teacher's own lessons leave out their own name (P1)

The text below is the original plan.

**Problem.**
- Lesson slots point to `teachers` (`teacher_id`), and `/lesson-slots/mine` and the schedule detail send no names.
- The frontend has no teacher list, so the grid shows no teacher.

**Design.**
- Include `teachers.users_teachers_teacher_idTousers { firstname, lastname }` in the slot reads (`findMine`, the schedule's slots) and map it to `teacher_name` in the DTO.
- The grid and the dashboard's "Heute" panel show it beside the room.
- **Tests:** repository and e2e for the field, component tests for the grid.

### G5 Task filter for documents — backend, S

**Done in #153** (commit `7b3710e`; plan in [TEACHER_DOCS_ROLES_GOALS.md](TEACHER_DOCS_ROLES_GOALS.md), log in [TEACHER_DOCS_ROLES_PROGRESS.md](TEACHER_DOCS_ROLES_PROGRESS.md)). Decided:
- the filter `?task_id=` narrows the existing `GET /documents` query, not `findForTask`, so the access rules and the answer's fields stay as they were (P2)
- a task without visible documents gives an empty list, not a 404 (P2)
- the grading dialog (`GradeModal`) uses it too, as it loaded every document the same way

The text below is the original plan.

**Problem.** The task panel's submissions load every document the user may see and filter by task in the browser (FE9). This is wasteful with many documents.

**Design.**
- `GET /documents?task_id=<id>` uses the existing `findForTask` query, still restricted by the access rules (`DocumentAccessService`).
- The panel's store call passes the id.
- **Tests:** e2e for a student (own and shared only) and a teacher.

### G6 Role in another person's profile — backend, S

**Done in #153** (commit `c45d133`; plan in [TEACHER_DOCS_ROLES_GOALS.md](TEACHER_DOCS_ROLES_GOALS.md), log in [TEACHER_DOCS_ROLES_PROGRESS.md](TEACHER_DOCS_ROLES_PROGRESS.md)). Decided:
- `GET /users/:id` sends `roles: string[]`, by role id; the own profile is unchanged (P4)

The text below is the original plan.

**Problem.** `GET /users/:id` sends no role, so the admin's read-only profile (K14) shows none.

**Design.**
- `findSummary` also selects `user_roles { roles { name } }`.
- The DTO adds `roles: string[]`, and the profile shows them as chips.
- **Tests:** repository and e2e (admin only, unchanged).

### G7 Login history — backend, M

**Issue #165.**

**Done in #165** (branch `165-active-sessions-in-the-profile`; plan in [SESSIONS_GOALS.md](SESSIONS_GOALS.md), log in [SESSIONS_PROGRESS.md](SESSIONS_PROGRESS.md)). Decided:
- browser and OS only, no IP address (by you)
- the routes are `GET /auth/sessions` and `DELETE /auth/sessions/:id`, where the browser sends the session cookie that marks "dieses Gerät" (D1)
- a stable `session_id` carried through every rotation (D2); the column is `device`, holding only the label (D3)
- the current session has no button (D4); a signed-out device keeps its access token for up to 15 minutes, and the confirmation says so (D5)

The section below is the original proposal.

**Problem.** The old "Aktivität" tab showed made-up data and was removed (FE16). A real one needs sessions with devices.

**Design.**
- `refresh_tokens` gets `created_at`, `last_used_at` and `user_agent` (shortened to browser and OS).
- `GET /users/me/sessions` lists the active sessions: device, first and last use, "dieses Gerät".
- `DELETE /users/me/sessions/:id` signs one out; the password change already ends all others.
- Profile tab "Sitzungen" instead of "Aktivität".
- **Tests:** e2e (only own sessions, revoke works, the current one marked); unit for the user-agent parsing.
- **Privacy:** store browser and OS only, not the IP address. **Decided 2026-12-10** in #165, as proposed.

### G8 Edge (T71, open question O1) — test only, S

**Done in #158** (branch `158-e2e-preview-build-edge`, commit `3aeac87`; plan in [E2E_PREVIEW_GOALS.md](E2E_PREVIEW_GOALS.md), log in [E2E_PREVIEW_PROGRESS.md](E2E_PREVIEW_PROGRESS.md)). Decided:
- O1: an Edge run on Linux in CI is enough for T71
- `frontend-e2e` runs as a matrix in Chrome and Edge on every CI run, `fail-fast: false`
- T71 is Implemented

**Problem.** Playwright here runs Chromium and Firefox; T71 (Edge) stays Partial.

**Proposal.**
- The CI image of `frontend-e2e` (`cypress/browsers`) contains Edge.
- Add a matrix entry `npx cypress run --browser edge` to the job, and a screenshot run with `--browser msedge` where Edge is installed.
- With both green, T71 becomes Implemented.

**Decision needed.** O1 itself: is a CI run in Edge for Linux enough, or does it have to be Edge on Windows?

### G9 Deadlines saved by the old form — data, S

**Closed without a change (2026-12-10).** Only the seeded databases (dev, test, CI) hold tasks from before FE10, and there re-seeding is enough. Real data from before FE10 would exist only on a production server, and EffSync has never run on one. The shift of old demo deadlines is accepted. If such data ever turns up, the design below still applies.

The text below is the original plan.

**Problem.**
- The old task form sent the deadline's wall-clock time as UTC.
- Those tasks now show 1 to 2 hours later in Austria (decision K5).
- New saves are correct.

**Design.**
- A one-off migration script, not a schema change.
- It shifts the deadlines of tasks last changed before the FE10 deploy by the Vienna offset of their date (−1 h in winter, −2 h in summer).
- Dry run first, listing the affected tasks.
- Needs a backup and the deploy date.

**Decision needed.** Fix the data, or accept the shift for the old demo data? On the seeded databases, re-seeding is enough.

### G10 Touch dragging on a real device — test only, S

**Issue #166.**

**Done 2026-12-11** (manual check, entry in [FRONTEND_PROGRESS.md](FRONTEND_PROGRESS.md)): on a Samsung Galaxy S23 with Samsung Internet, over the local network (Vite with `--host`, the API through its proxy). Dragging a card by its grip between columns, scrolling while dragging, scrolling without an accidental drag, and the status menu all work. No iPhone was at hand; iOS stays unchecked.

The section below is the original proposal.

**Problem.** Board drag on touch is verified in emulation only (FE8).

**Proposal.**
- A manual check on one Android and one iOS phone: drag a card between columns, scroll while dragging, and the status menu.
- The result goes into FRONTEND_PROGRESS.md.
- The status menu stays the reliable path whatever the result.

### G11 Faster, stable e2e runs — CI, S

**Done in #158** (commit `51ded90` and the EP3 commit; plan in [E2E_PREVIEW_GOALS.md](E2E_PREVIEW_GOALS.md), log in [E2E_PREVIEW_PROGRESS.md](E2E_PREVIEW_PROGRESS.md)). Decided:
- Q15 revised: CI builds the frontend and tests it with `vite preview`; Cypress runs in about 02:25 instead of 03:33
- Cypress's default timeouts (4 s, 5 s) for the preview run; `test:e2e:dev` and `test:e2e:open` keep 15 s and 20 s for the dev server
- Vitest's timeout 15 s → 10 s; the slowest test took 3.2 s with and without load, so the dependency optimizer wasn't tried

**Problem.**
- Cypress runs against the cold Vite dev server (decision Q15).
- On a busy machine the first page of a spec took 7 to 18 s, so FE16/FE17 raised the timeouts:
  - Cypress: 15 s per command, 20 s per request.
  - Vitest: 15 s per test.

**Design.**
- Build once and serve it with `vite preview` in `frontend-e2e`, so pages load in well under a second.
- Then lower the Cypress timeouts back towards the defaults.
- Keep the dev-server run only locally (`npm run e2e:dev`).
- Vitest's cold imports can be warmed with `deps.optimizer` or `server.deps.inline` before lowering its timeout.

**Decision needed.** Q15 chose the dev server on purpose (the same code path as development); switching to a preview build changes that decision.

### G12 Refresh token in an httpOnly cookie — backend and frontend, M–L

**Done in #149** (branch `149-sign-in-with-cookies`, commits `1941f4b`, `bfd3768`, `f1c8aee`, `9ce4af5`, `867c855` and the docs commit; plan in [COOKIE_GOALS.md](COOKIE_GOALS.md), log in [COOKIE_PROGRESS.md](COOKIE_PROGRESS.md)). Decided:
- the access token in memory
- one domain in production (P1)
- no transition release (P2)
- G7 stays separate (P3)
- a migration revokes the sessions from before (P4)

The section below is the original proposal.

**Issue:** #149. It goes further than this item: no `localStorage` at all, including the language before login (then a readable cookie).

**Problem.**
- Both tokens live in `localStorage`, where any script in the page can read them:
  - `authToken`, the access token (JWT, 15 minutes)
  - `refreshToken`, valid for 7 days
- If an XSS hole ever existed, an attacker could steal the refresh token and keep the session for a week.
- The Google sign-in also passes both tokens in the URL fragment (`/auth-callback#token=…&refreshToken=…`).

**Today's protection, which stays.** No cookie carries the login, so another site can't send requests with the user's credentials (CSRF). The move must not give that up.

**Design.**
- **Refresh token in a cookie.**
  - `POST /auth/login`, `POST /auth/2fa/verify` and the Google callback set it as a cookie, e.g. `effsync_rt`, with `HttpOnly`, `Secure` (in production), `SameSite=Strict`, `Path=/api/auth` and `Max-Age` of 7 days.
  - The JSON answer no longer contains it.
- **Refresh and logout.**
  - `POST /auth/refresh` reads the cookie (`cookie-parser`), rotates the token as today and sets the new cookie.
  - `POST /auth/logout` revokes it and clears the cookie.
  - Without a cookie: 401.
- **CSRF on the two cookie routes.**
  - `SameSite=Strict`, plus a check that `Origin` is `FRONTEND_URL`.
  - The refresh answer (the new access token) is readable only by that origin, through CORS with `credentials: true`, which is set already.
- **Access token in memory.**
  - The access token stays a Bearer header but lives in the auth store, not in `localStorage`.
  - After a reload the app first calls `POST /auth/refresh` (the cookie goes with it) to get a new access token; the router guard waits for it.
  - The socket connection takes the token from the store.
- **Google sign-in.** The callback sets the cookie in its redirect response; the fragment carries no token anymore, only the 2FA challenge where needed.
- **What stays in `localStorage`.**
  - `language` (before login, not secret).
  - `userId` and `userRole` aren't needed anymore, because they come from `/users/profile` after the refresh.
- **Moving existing sessions.** For one release, a `refreshToken` found in `localStorage` is exchanged once through the old body route and then deleted. After that the body route goes away.

**Tests.**
- **Backend e2e:**
  - the cookie flags
  - no token in the JSON answer
  - rotation through the cookie
  - logout clears it
  - refresh without a cookie or from a foreign `Origin` gives 401/403
  - 2FA and Google set the cookie
- **Frontend:**
  - no token in `localStorage` after login
  - a reload restores the session through refresh
  - an expired access token is refreshed once for parallel requests (existing behaviour)
  - logout ends it
- **Cypress:** sign in, reload, still signed in.

**Decisions needed.**
- Access token in memory (more secure; a reload costs one refresh request) or keep it in `localStorage` (simpler)? Proposal: memory.
- **Production setup:** the cookie needs frontend and API on the same site, e.g. one domain behind the reverse proxy from the README, or `api.` as a subdomain. That decides `SameSite` and the cookie's domain.

**Relation to G7.** G7 (sessions with devices) touches the same `refresh_tokens` table and routes; doing both together saves a second round of auth changes.

### G13 Screen-reader test — test only, S

**Issue #167** (later; proposal: Orca on Linux, as it needs no extra device).

**Problem.**
- The WCAG checks are automated: axe in CI, a keyboard walk, a visible focus.
- No one has used the app with a screen reader yet. Issue #47 (AP 8.5) asks for accessibility checks, and a screen reader is the part a script can't judge.

**Proposal.**
- One pass each with NVDA (Windows, Firefox or Chrome) and VoiceOver (macOS or iOS, Safari).
- The tasks:
  1. sign in
  2. create a task
  3. move it on the board
  4. open the detail panel
  5. send a chat message
  6. upload a document
  7. change the theme and the language
- Note what is announced, what is missing and what is confusing.
- Findings become fixes; the result goes into FRONTEND_PROGRESS.md and the issue.

### G14 OAuth `state` for the Google sign-in — backend, S–M

**Done in #152** (branch `152-oauth-state-google-sign-in`, commits `7568b67`, `32b096b` and the docs commit; plan in [OAUTH_STATE_GOALS.md](OAUTH_STATE_GOALS.md), log in [OAUTH_STATE_PROGRESS.md](OAUTH_STATE_PROGRESS.md)). Decided:
- the state in the cookie `effsync_oauth`, no session store (C1)
- its own guard in front of passport, so a wrong state never reaches Google (C2)
- every failed callback goes to the login page (C3); an account conflict gets its own message (C4)
- the mode (sign-in or reset) comes from the cookie, which also closes the same hole in the Google reset path

The text below is the original plan.

**Found** by the code review of #149 (CK5). It is older than #149: before, the callback's tokens in the URL fragment had the same effect.

**Problem.**
- `GoogleAuthGuard` starts the OAuth flow without a `state`, and the callback doesn't check one.
- An attacker can start a Google sign-in with their own account, stop at `/api/auth/google/callback?code=…`, and send a victim to that URL.
- The callback then sets the attacker's session cookie in the victim's browser (login CSRF). Whatever the victim then uploads or writes lands in the attacker's account.
- Decision C6 of #149 closes this for the password login, the 2FA step and the password change, but not for the callback.

**Proposal.**
- A random `state` per sign-in, kept in a short-lived httpOnly cookie (`SameSite=Lax`, because the redirect back from Google is a cross-site top-level navigation) and compared in the callback.
- Alternatively passport's `state: true` with a session store, which the API doesn't have yet.
- **Tests:** e2e: a callback without a `state`, or with the wrong one, sets no cookie and redirects to `/login?error=google`.

### G15 Comments and grade remarks in the task panel — frontend, S–M

**Done in #164** (branch `164-member-list-for-teachers-comments-and-grade-remarks-and-an-autocomplete`; plan in [TASK_THREAD_GOALS.md](TASK_THREAD_GOALS.md), log in [TASK_THREAD_PROGRESS.md](TASK_THREAD_PROGRESS.md)). Decided:
- the grade remarks collapsed, dashed and grey, with "Nur Lehrkräfte schreiben hier · keine Benachrichtigung" (students on the task read them too); the comment box says who is notified (P1, D1)
- typing `@` offers only the people on the task, without the writer; a picked mention is plain `@username` in blue (P2, D2)
- the people load with the first `@` from `GET /tasks/:id/members` (D3)

The text below is the original plan.

**Found** in the manual Mailpit check of #161 (2026-12-10).

**Problem.**
- The task panel shows two text boxes one above the other: "Anmerkungen zur Bewertung" (`TaskGradeRemarks.vue`, `/tasks/:id/grade-remarks`) and the comment box ("Kommentar schreiben … mit @benutzername erwähnst du jemanden").
- They look alike, so a teacher easily writes a comment into the remarks box. A remark sends no notification and no mail, and an `@name` in it mentions nobody. In the check, both test texts landed there and no mail came, while "Noch keine Kommentare." stood below.
- Mentions have to be typed by hand: you must know the exact username (`@alehrerin`), with no help.

**Proposal.**
- Rework the UI/UX of the panel's lower part: make clear which box is a comment (seen by everyone on the task, notifies) and which a grade remark (teachers only, silent); for example a clearer heading and hint, a different look, or the remarks in their own tab or collapsed.
- An autocomplete for `@`: typing `@` opens a list of the people on the task (creator, assignee, members), filtered as you type; picking one inserts the username. **Decided 2026-12-10:** only the people on the task, nobody else; a picked mention looks like a typed one today (`@username` in blue, the rest normal, no chips).
- **Tests:** unit tests for the autocomplete (opens on `@`, filters, inserts, keyboard), Cypress for writing a comment with a picked mention.

### G16 Empty member list for teachers in the task form — frontend, S

**Done in #164** (commit `7561925`): the form takes the people from `GET /users/for-chat`; labels name the username. The members list of an existing task showed "Name ()" for the same reason and is fixed too.

The text below is the original plan.

**Found** in the manual check of #161 (2026-12-10).

**Problem.** The "Mitglieder" select of a new task loads `GET /users` (`TaskForm.vue:240`), which needs `manage_users`. Teachers and students don't have it, so the list stays empty and they can't add anyone; only admins and users with an extra `manage_users` grant (Anna in the seed) can.

**Proposal.** `GET /users/for-chat` already exists for this (`view_dashboard`, id, name and username, without the ghost user), and the members list of an existing task (`TaskMembersList.vue`) already uses it through `userStore.fetchForSelection()`. The form switches to it.

### G17 Installable as an app (PWA) — frontend, S

**Done in #170** (branch `170-install-effsync-as-an-app-pwa`; plan in [PWA_GOALS.md](PWA_GOALS.md), log in [PWA_PROGRESS.md](PWA_PROGRESS.md)).

**Found** in the manual phone check of #166 (2026-12-11): the browser offered no "install" for EffSync.

**Done:**
- a web app manifest and icons from the logo
- a service worker that keeps only an offline page, registered in the production build
- the Apple home-screen tags

Offline use with data stays future work F7.

### G18 Production deployment with Docker — backend and ops, M

**Done in #173** (branch `173-production-deployment-with-docker`; plan in [DOCKER_GOALS.md](DOCKER_GOALS.md), log in [DOCKER_PROGRESS.md](DOCKER_PROGRESS.md)).

**Done:**
- Dockerfiles for backend and frontend (nginx) and `docker-compose.prod.yml` with PostgreSQL
- a production bootstrap for roles, permissions and the first Superuser
- `GET /api/health` and `TRUST_PROXY`
- backups through Compose
- a CI job that builds the images and smoke-tests the stack

It is the base for the operations manual (#49).

**Found, not done:**
- The backend refuses to start without `GOOGLE_CLIENT_ID`, so a school without Google sign-in must set placeholders. Making Google sign-in optional (no strategy, no button) is a small follow-up.
- Pinning the base images by digest, scanning them, and security headers for the SPA in nginx (CSP) belong to the security review (#174).

## 3. Suggested order

1. ~~**G4, G6, G5** (each S, backend reads only, no schema change): quick wins that remove visible gaps.~~ Done in #153.
2. ~~**G3** lesson editor (frontend), which benefits from G4.~~ Done in #156.
3. ~~**G1** chat read tracking (schema change; F12).~~ Done in #160.
4. ~~**G2** comment mails, then the digest (F13).~~ Done in #161.
5. ~~**G7** sessions~~ done in #165 (~~together with **G12**~~, which was done in #149).
6. ~~**G14** OAuth `state` soon, as it closes the last login-CSRF path.~~ Done in #152.
7. ~~**G16 and G15**~~ done in #164.
8. ~~**G11, G8**~~ done in #158; ~~**G10**~~ done in #166 (Android), **G13** (#167) with Orca; ~~**G9**~~ closed without a change.

Each item runs like a redesign milestone: an issue, tests first, the code review, an entry in FRONTEND_PROGRESS.md (or a new PROGRESS file), a local commit, and the THESIS_ALIGNMENT.md row (F12, F13, T71) updated when it closes a claim.
