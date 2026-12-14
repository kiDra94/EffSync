# Security Progress – EffSync

Log of issue #174 (plan: [SECURITY_GOALS.md](SECURITY_GOALS.md), findings: [SECURITY_REVIEW.md](SECURITY_REVIEW.md)).

## 2026-12-13 – Review and plan

- Whole code base reviewed. Seven findings were verified live against the test database: five HIGH, two MEDIUM. There are twelve lower ones.
- Decisions S1–S10 made.

## 2026-12-13 – SR1: Schedules leak password hashes (Vuln 2)

**Done:**
- `findDetailed` gives each student's `user_id`, `firstname`, `lastname` and `username` only.
- `PrismaService` omits `users.password_hash` and `users.google_id` from every query (Prisma `omit`, typed). The type check showed every place that still needs them: the user repository asks for them back with `omit: { password_hash: false, google_id: false }`, and two e2e tests that read them do the same.

**Test** `test/security-user-fields.e2e-spec.ts`:
- red on the old code: the schedule had `password_hash`, `google_id`, `email` and the timestamps;
- a student's schedule shows exactly the four name fields for students 4–8 (it checks that they are there, so an empty list can't pass);
- the database client leaves out hash and Google id, also in a nested include, and gives them when asked;
- a sweep over 15 read routes of a student and an admin: no `password_hash`, no bcrypt hash, no `google_id`.

**Test review:**
- Mutation: the old `users: true` in the schedule makes the schedule test fail (extra fields `email`, timestamps).
- Mutation: no global `omit` makes the client test fail.
- The review found the test's own mistake: it took user 7 for `ffuchs`, which is only true in the dev seed (in the test seed it is `sschwaiger`), so the first mutation run failed for the wrong reason. The user is now looked up by name and the mutation repeated.
- The sweep may pass on routes that return empty lists; it is a second line, the two tests above guard the fix.

**Noticed, not a security issue:** `GET /api/users/me` is a 500 (`me` taken as `:id`).

**Checks:** unit 885/885, e2e 294/294, lint, type check, build, knip, dependency-cruiser.

## 2026-12-13 – SR2: Taking over chats through PATCH (Vuln 1)

**Done:**
- `UpdateChatRoomDto` is its own class with `name` only; `task_id`, `class_id`, `is_private` or `direct_chat_hash` in a PATCH is a 400 (`forbidNonWhitelisted`).
- `ChatRoomsService.updateRoom` and the repository write `{ name }` only, whatever they are handed.
- The frontend never renames rooms, so nothing changes there.

**Tests:**
- e2e `test/security-chat-room-links.e2e-spec.ts`:
  - red on the old code: all four PATCHes were 200, and the teacher opening the task chat landed in the attacker's room;
  - each link field is refused with 400 and the room row stays as it was;
  - the teacher's task chat and direct chat are other rooms; the attacker reading the direct chat gets 403 and not its message;
  - renaming still works.
- Unit (`chat-rooms.service.characterization.spec.ts`): `updateRoom` writes only the name, even when handed the links.

**Test review:**
- Mutation: the old DTO makes the four refusal tests fail. The other two still pass, because the service keeps only the name (second line).
- Mutation: service and repository passing the data through make the unit test fail.
- `status >= 403` would also have accepted a 500; it is now exactly 403.
- The rename test runs after the refusals on the same room; it asserts the links are still empty, so it would also catch a refusal that wrote anyway.

**Checks:** unit 886/886, chat and security e2e 53/53, lint, type check, knip, dependency-cruiser.

## 2026-12-13 – SR3: Task documents, parent and e-mails (Vuln 4, L4)

**Done:**
- `GET /tasks/:id/documents` is gone (route, service, port and repository method; the frontend never used it). A task's documents come only from `GET /documents?task_id=`, under the documents' access rules.
- Task reads give the parent as `{ task_id, title }` only.
- Found while fixing: task reads also sent the creator's and the assignee's **e-mail** to every reader of the task. They now give `user_id`, `firstname`, `lastname` (the frontend only shows the names).

**Test** `test/security-task-reads.e2e-spec.ts` (a teacher's task with students A and B; B hands in, the teacher grades):
- red on the old code: the route answered 200, the parent came with all its fields, the people with their e-mail;
- the route is a 404;
- eight read routes of member A show nothing of B's feedback, file content, file name or `file_blob`;
- control: B sees the own feedback, so the data the checks look for exists;
- a subtask of A names its parent (a 404 for A) by id and title only, without the parent's description;
- creator and assignee come without e-mail, also in the task list.

**Test review:**
- The red run is the mutation check: each of the three tests failed on the old code for the expected reason (200 instead of 404, 16 extra parent fields, the `email` key).
- The checks on eight routes were green before the fix too. They guard the neighbouring routes; the 404 test guards the fix itself.
- The sweep's names showed `[Function anonymous]`; they now show the route.
- The full e2e run found an order dependency: `task-rules` read user 5's *first* "added to a task" notification, and the new test adds user 5 to a task. `task-rules` now reads the newest (the same cause as in #153 FG4).

**Checks:** unit 885/885, e2e 312/312, lint, type check, knip, dependency-cruiser.

## 2026-12-13 – SR4: Stored XSS through uploads (Vuln 3, L10)

**Done:**
- Backend (`domain/file-type.ts`):
  - `storedMimeType(extension)`: an upload is stored with its extension's type; the client's `Content-Type` is no longer passed to the service at all.
  - `contentContradictsExtension`: PDF and image types must have their magic bytes (an SVG named `.png` or text named `.pdf` is a 400).
  - `downloadContentType`: the known text types go out as `text/plain; charset=utf-8`, the other known types as they are, anything else (an older `text/html` or `image/svg+xml` row) as `application/octet-stream`. Every download carries `Content-Security-Policy: sandbox`.
- Migration `20261213100000_document_mime_from_extension`: every stored type is set from the name's extension (`application/octet-stream` without a known one). It is generated from the same table as `storedMimeType`.
- Frontend (`documentFiles.js`): `previewType` allows PDF, PNG, JPEG, GIF, WebP, BMP and text (shown as `text/plain`); `openBlob` downloads anything else and opens an allowed file in a blob of its own with the allowed type. `DocumentView` relies on it; `TaskSubmissions` gets the same check through `openBlob`.
- nginx (`frontend/security-headers.conf`, included in each app location; `/api/` and `/socket.io/` keep the backend's headers without a second copy): CSP with `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`; `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`. `style-src` keeps `'unsafe-inline'` for the style attributes Vue and Popper set.

**Tests:**
- e2e `test/security-uploads.e2e-spec.ts` (five uploads, the route's limit per minute):
  - red on the old code: 9 of 10 failed (stored `text/html`, SVG as `.png` and text as `.pdf` taken, downloads as stored);
  - a `.txt` sent as `text/html` is stored and downloaded as plain text, with `sandbox`, `nosniff` and `attachment`;
  - SVG as `.png` and text as `.pdf` are refused, a real PNG keeps `image/png`, a `.docx` sent as `text/html` gets the Word type;
  - older rows with HTML, SVG and XHTML types download as bytes, a Markdown row as plain text;
  - the migration's statement fixes seven sample rows, including an upper-case extension and a name without one.
- Unit `domain/file-type.spec.ts` (33 cases) for the three rules.
- Vitest `documentFiles.spec.js`: the allow-list (HTML, SVG, XHTML, XML, JavaScript, empty never open), `openBlob` downloads HTML, SVG and untyped blobs and opens text in a new `text/plain` blob.
- Docker smoke test: the five app paths and a built script carry the headers, `/api/` has no second copy, the download is `text/plain` with `sandbox`.
- In Chromium against the stack (behind a throwaway Caddy with `tls internal`):
  - nine pages without a CSP violation, and the WebSocket connects over `wss://`;
  - an HTML blob opened from the app doesn't run its script ("Executing inline script violates … script-src 'self'"), so the CSP is a second line even for an older row.

**Test review:**
- Mutation: without the `sandbox` header 6 e2e tests fail; without the magic-byte rule the two refusals fail. The red run covered the rest.
- The review changed two expectations before the fix was final:
  - an older `text/html` row was first expected as plain text; plain text would be safe too, but the stricter rule (only the known text types become text) is now in the test and the code;
  - the migration rows were created with `Promise.all` and compared by id, so their order was random; they are now created one by one.
- Two older unit tests uploaded "pdf data" as a `.pdf`; they now start with `%PDF`, as the new rule requires.

**Open for the manual check:** whether a PDF still opens in a tab under `object-src 'none'` (headless Chromium can't show PDFs).

**Checks:** backend unit 918/918, e2e 323/323, frontend Vitest 1223/1223, lint, type check, knip, dependency-cruiser, Docker smoke 10/10.

## 2026-12-13 – SR5: Changing other people's tasks (Vuln 5)

**Done:**
- Domain (`task-member-rights.ts`): `taskEditAccess` sorts a user into four levels over the task and the tasks above it:
  - `full`: Admin/Superuser, the creator, or a creator above (they already had every flag);
  - `write`: a member row with W;
  - `progress`: the assignee or a member without W. The assignee's READ+WRITE in `effectiveTaskFlags` stays for the member routes and does not count here;
  - `none`: everyone else.
- `fieldsBeyondAccess` names the fields a level may not change:
  - `write` may change everything except the deadline, the assignee and the parent;
  - `progress` may change only the status and the progress.
- `changedTaskFields` (`task.ts`): a field sent with its stored value is no change, because the task form sends the whole task. Tags and rules count as changed whenever they are sent.
- `TaskService.update` refuses the whole change (403) when one changed field is beyond the access. It checks this after the lock and before any other check. The level comes from `TaskMembersService.editAccess`, which reads the chain and asks for the role only below `full`.
- `GET /tasks/:id/can-edit` follows the same rule: true for `full` and `write` while the task isn't locked. `mayEdit` (creator only) is gone.
- The task list sends the members' `flags`, so the app knows who has W.
- Frontend: `taskRights` applies the server's rule over the task and the tasks above it (`edit`, `status`, `plan`).
  - The board offers moves and dragging only with `status`.
  - The detail panel shows the status menu with `status`, and priority and editing with `edit`. Subtasks can be ticked with `status`.
  - The calendar drags a task only with `plan`, and the form locks the deadline without `plan`.
  - The store's silent update of a project after a part changed (`checkAffectedParents`) keeps the project's state when the server refuses it; the server completes projects itself.

**Tests:**
- e2e `test/security-task-edits.e2e-spec.ts` (16):
  - a READ member, a teacher with READ and the assignee move status and progress, but title, description, priority, deadline and assignee are refused and the task stays exactly as it was;
  - a mixed change is refused as a whole;
  - the review's exploit (moving the task under one's own and then changing the classmate's flags) is refused;
  - the W member changes title, description, priority and status, but not the deadline, the assignee or the parent; the form's unchanged values pass;
  - the creator and the Superuser change every field;
  - `can-edit` gives the same answer for all six.
- Seven people: the tokens come from `AuthService.issueTokenFor`, as in `task-member-rights`, because the login allows only 3 sign-ins a minute.
- Red on the old code: 9 of 16 failed (every refusal, and `can-edit` for the Superuser and the W member); the 7 allowed paths were green before and after.
- Unit: `taskEditAccess`, `fieldsBeyondAccess`, `changedTaskFields`, and `canEditTask` with the four levels.
- Vitest:
  - `taskRights` per role and over the chain;
  - the calendar drag by role;
  - the card menu (assignee, W member, outsider), the panel (assignee status only, teacher outside nothing) and the board drag;
  - subtask ticks for a member without W;
  - the form's deadline;
  - the store keeps a refused project's state.

**Test review:**
- The first red run failed for the wrong reason (the login's limit of 3); the tokens now come from the AuthService.
- "Changes nothing else" compared single fields, one of them with `not.toBe(3)`. It now compares the whole task with the state before.
- An unused membership of an outsider in the move test was removed.
- Two fixtures sent an "assignee" that was already the assignee (no change). They now send someone else.
- Mutations, all caught:
  - backend: W allowed the owner's fields (3 e2e fail), the assignee counted as a writer (2 fail), every sent field counted as changed (the form case fails), `can-edit` for the creator only (fails);
  - frontend: every member writes (2 fail), teachers own everything (3 fail), moves for everyone (fails), the board drags everything (fails), the deadline open in the form. That last one was missed at first, and the form test was added for it.

**Checks:** backend unit 927/927, e2e 339/339, frontend Vitest 1229/1229, lint, type check, knip, dependency-cruiser.

## 2026-12-13 – SR6: Live sockets after sign-out (Vuln 6)

**Done:**
- The access token names its session (`sid`).
  - `SessionService.signIn` picks the session id, signs the access token with it first and then opens the session. Login, 2FA login and the password change use it.
  - `start` (Google) also picks the id itself.
  - `refresh` signs with the session's id.
- `JwtRealtimeAuthenticator` accepts only a token with `sid` whose session is active (`RefreshTokenRepository.isSessionActive`), and hands the gateway the session and the token's expiry.
- The gateway (`SocketIoRealtime`):
  - puts each socket into `session_<id>` as well;
  - disconnects it when its token expires (one timer per socket, cleared on disconnect);
  - implements the new port `RealtimeSessions` (`disconnectUser`, `disconnectSession`) in shared/application, so identity-access doesn't depend on the transport.
- Sockets are disconnected after:
  - a password change or reset (after the commit; a failed change keeps them);
  - turning 2FA on;
  - deleting an account;
  - signing one session out (`DELETE /auth/sessions/:id`);
  - logging out (`revokeSessionOfToken` now returns the session id).
- The browser of a session that still lives reconnects with a fresh token, through the existing `reconnectWithFreshToken`; the comment in `socketAuth.js` now says what the gateway really does.
- e2e tests that signed in through `AuthService.issueTokenFor` now use `SessionService.signIn`.

**Tests:**
- e2e `test/security-sockets.e2e-spec.ts` (7). Sessions come from `SessionService.start` and the real refresh route, as the app gets its tokens, past the login's limit:
  - a password change ends the sockets of both sessions, the old token opens no new one, and the new session's token does;
  - signing one session out, or logging it out, ends only its socket; the other stays open for 1.5 s and the old token is refused;
  - turning 2FA on and deleting the account end the sockets;
  - a token valid for two more seconds ends its socket;
  - a token without `sid` is refused.
- Red on the old code: all 7 failed ("still connected").
- Unit tests:
  - gateway: session channel, refusal without a session or with an ended one, expiry with fake timers, no timer after the socket closed, `disconnectUser` and `disconnectSession`;
  - `SessionService`: `signIn` (token first, no session when it fails, the same id in the row), a new id per `start`, refresh with `sid`, logout and revoke end the session's sockets, and nothing for an unknown one;
  - `PasswordResetService`: disconnects after the commit, not on a failed change;
  - 2FA, deletion, and `issueTokenFor` signing `sid`.

**Test review:**
- The red run first used the `Promise.race` of a single promise; that was simplified.
- A counter-check was added: the session the password change starts must still connect. Without it, a fix that refuses every socket would also pass.
- Mutations, all caught:
  - no active-session check: 4 fail;
  - the password change keeps the sockets: 1 fails;
  - revoking one session ends all sockets: "only that session" fails;
  - no expiry timer: 1 fails;
  - `sid` optional: 1 fails.

**Live:** in the Docker stack the smoke test signs in and authenticates the socket; in Chromium behind Caddy the app connects its sockets after sign-in and after a reload (token from the refresh route).

**Checks:** backend unit 933/933, e2e 346/346, frontend Vitest (socketAuth 4/4), lint, type check, knip, dependency-cruiser, Docker smoke 10/10.

## 2026-12-13 – SR7: Google linking keeps the attacker's password (Vuln 7)

**Done:**
- `AuthService.signInWithGoogle` links an account by verified e-mail through `linkByEmail`, in one unit of work:
  - `UserRepository.linkGoogleAccount` (was `linkGoogleId`) sets the Google id and clears `password_hash`;
  - all refresh tokens are revoked;
  - the 2FA row is deleted.
- After the commit, the account's sockets are disconnected (`RealtimeSessions`, SR6).
- An account found by its Google id, and a new account, stay as they are.
- AuthService gets the refresh token and 2FA repositories, the unit of work and the realtime port.
- Profile, security tab: a hint for accounts without a password links to "Passwort vergessen", where the e-mail link or the Google path sets one without the current password.

**Tests:**
- e2e `test/security-google-link.e2e-spec.ts` (4). Someone registers with the owner's address, signs in and turns 2FA on; then the owner signs in with Google (`signInWithGoogle`, as GoogleStrategy calls it). Then:
  - the password is cleared and the old one gets 401;
  - the old refresh cookie gets 401 and no session is left;
  - the 2FA row is gone;
  - the owner sets a password through the reset token, signs in with it, and a second Google sign-in keeps it.
- Red on the old code: 3 of 4 failed (password, session and 2FA kept); the reset path was green before and after.
- Unit (`auth.service.google.spec.ts`):
  - the link runs in one unit of work and disconnects only after it;
  - an account that is already linked, and a new one, are left alone.
- Vitest: the security tab's hint links to `ForgotPassword`.

**Test review:**
- The first red run failed for the wrong reason: the registration data broke the DTO (username shorter than 7 characters, last name shorter than 3). It was fixed before the real red run.
- The tests after `beforeAll` read the state of one link. Only the last one changes it (a new password), on purpose as the closing step.
- Mutations, each caught by exactly its own test:
  - the password kept;
  - the sessions kept;
  - the 2FA kept.

**Checks:** backend unit 935/935, e2e 350/350, frontend Vitest 1230/1230, lint, type check, knip, dependency-cruiser.

## 2026-12-13 – SR8: Teachers and documents of private tasks (S3)

**Done:**
- `DocumentAccessService.scope` replaces `canReadAll` and returns:
  - `all` for Admin and Superuser;
  - `staff` for teachers;
  - `student` in a student context;
  - `related` for everyone else.
- The repository turns the scope into one filter (`inScope`). For `staff` that is:
  - what anyone reaches (own, shared, the teacher's tasks and notes);
  - documents without a task;
  - documents linked to a task the teacher sees. Those tasks come from the task list's visible set (`taskScopeSql`, decision I5), and only among tasks that have documents.
- The list, `?task_id=`, the detail, the download and grading all go through it.
- `GET /documents/by-task/:id`: Admin, Superuser, the creator, or a teacher who sees the task (`TaskVisibilityService.isVisible`).
- `PATCH /documents/:id/allow-resubmit` now checks the document access too. Before, any teacher could reopen any graded submission's task.
- `accessLevel` checks the scope before the uploader, so a hit needs one query less.

**Tests:**
- e2e `test/security-teacher-documents.e2e-spec.ts` (7). A student's private to-do has a file graded by the Superuser. Then:
  - the teacher doesn't list it, also not with `?task_id=`;
  - the detail, the download and by-task answer 403;
  - grading and the release answer 403, and the grade and the task stay unchanged.
- What stays:
  - the teacher reads a file without a task and the files of their own task;
  - the teacher reads a task they see only as a member;
  - the Superuser and the student read everything of theirs.
- Red on the old code: 3 of 6 failed (list, read routes, grade and release).
- Unit (characterization):
  - the teacher's filter with the visible task ids;
  - Admin and Superuser without a filter and without the SQL;
  - by-task refuses a teacher who doesn't see the task and serves one who does.
  - The existing grading and download specs now say that the document is in the teacher's scope.

**Test review:**
- Mutations:
  - teachers read all again;
  - by-task ignores visibility;
  - the release without the access check;
  - no exception for documents without a task;
  - the admin treated as a teacher.
- All were caught except one: an empty visible set survived the first version, because the teacher's own task was already reached as creator. The member case was added, and now that mutation is caught too.
- Uploads stay at 4, under the limit of 5 per minute.

**Checks:** backend unit 937/937, e2e 357/357, lint, type check, knip, dependency-cruiser. No frontend change.

## 2026-12-13 – SR9: Admin and Superuser, stale role (L1, L2)

**Done:**
- L1:
  - `assertMayManageAccount` moved to `application/superuser-accounts.ts` (with `isSuperuser`). `UsersService` and `TwoFactorService` share it.
  - Only a Superuser now changes these on a Superuser's account (before: only `update` and `remove` were checked):
    - the 2FA reset (`DELETE /users/:id/two-factor`);
    - adding and removing direct permissions;
    - adding and removing roles.
  - The routes pass the acting user.
- L2: `JwtStrategy` takes the role from the database on every request (it already read the user there) and ignores the token's claim, so a demotion counts at once.

**Tests:**
- e2e `test/security-admin-superuser.e2e-spec.ts` (5). An Admin can't do any of these on the Superuser (403), and the state stays as it was:
  - reset their 2FA;
  - add or remove their direct permissions;
  - add a role or remove one.
- The Admin still manages a teacher's account.
- L2: a teacher whose role is taken away loses a document at once, with the old token. The teacher keeps the dashboard through a direct grant, since the route's permission comes from the database.
- Red on the old code: 4 of 5 failed.
- Unit:
  - `TwoFactorService.reset` refuses an Admin on a Superuser and lets a Superuser do it;
  - `JwtStrategy` returns the DB role and not the token's.
  - The controller and service specs pass the acting user.

**Test review:**
- The first L2 attempts passed on the old code for the wrong reasons:
  - a Student role in the DB already made a student context;
  - a user without roles already failed the route's permission.
  - The teacher with a direct grant is the case where only the token's role decides.
- The test DB is reset once per run, so `afterAll` restores the Superuser and pschmidt: no 2FA, no direct grants, the seed's roles.
- Mutations, all caught:
  - no check on the 2FA reset;
  - no check on adding a permission;
  - no check on removing a permission;
  - no check on adding a role;
  - no check on removing a role;
  - the token role again.

**Found on the way:** `chat-rooms.e2e-spec.ts` removed Laura from the class chat and never put her back. `chat-links.e2e-spec.ts` therefore failed whenever it ran after it, which the new file's position in the run brought out. Its `afterAll` now restores her. Checked with a sequencer that forces the order: red without the cleanup, green with it.

**Checks:** backend unit 938/938, e2e 362/362, lint, type check, knip, dependency-cruiser.

## 2026-12-13 – SR10: E-mail confirmation at registration (L3, S8)

**Done (backend):**
- Migration `20261213110000_email_verification`: `users.email_verified_at`, default `now()`.
  - Every existing account counts as confirmed.
  - So does every account made another way: admins, the bootstrap, Google and the seed.
  - Only the registration stores `NULL`.
- `RegistrationService` (registration moved out of `AuthService`; `assignDefaultRole` is now public):
  - `POST /auth/register` always answers 202 with the same body.
    - A free e-mail: the account is created unconfirmed (Student role) and gets the link.
    - A taken e-mail (case-insensitive): its owner gets a notice mail ("Du hast bereits ein Konto"), and nothing is created.
    - The password is hashed in both cases, so the timing doesn't tell them apart. The mails are not awaited.
    - A taken username stays a 409.
  - `POST /auth/verify-email` `{ token }` confirms the account and answers 204; a used link stays valid. The token:
    - is a JWT with purpose `verify-email`, valid 24 h;
    - is signed with `JWT_SECRET` plus the address, so it stops working when the address changes;
    - is never accepted as an access or reset token, and those are never accepted here.
  - The login checks the confirmation after the password and before 2FA or any token. An unconfirmed account gets 403 `{ error: "EMAIL_NOT_VERIFIED" }`, and the link is mailed again (at most one every 5 minutes).
- The address counts as confirmed after:
  - a Google link by e-mail (with SR7);
  - a password reset by e-mail or through Google.
- Mails: `RegistrationMail` in notifications, with `EmailService.sendEmailConfirmation` and `sendAccountExistsEmail` (both with a 5-minute cooldown per account). The links carry the token in the URL fragment (decision Q9).

**Done (frontend):**
- The registration shows "Postfach prüfen" with the address instead of opening the dashboard.
- New page `/verify-email#token=…` (`VerifyEmailView`). It takes the token out of the address bar and shows one of: confirmed, invalid/expired link, try later.
- The login explains an unconfirmed account.
- Texts in German and English; `/verify-email` added to the accessibility run.

**Tests:**
- e2e `test/security-registration.e2e-spec.ts` (9):
  - a free address gets 202, an unconfirmed Student account and the mail;
  - a taken address (upper case) gets the same body, nothing is created, and the owner gets the notice;
  - a taken username gets 409;
  - the login of an unconfirmed account gets 403 with the code;
  - an access token, a reset token and a confirmation link for another address are refused (401), and the account stays unconfirmed;
  - the mailed link confirms the account (twice in a row is fine), and the login works after it;
  - a password reset and a Google link confirm the account;
  - accounts made another way, the seed's included, are confirmed.
- Red on the old code: 7 of 9 failed. The taken address got 409, which was the enumeration.
- Unit:
  - `registration.service.spec.ts` (bcrypt cost 12 moved here from the AuthService specs), the controller, `password-reset.service.spec.ts`;
  - the AuthService specs test `assignDefaultRole` directly.
- Existing e2e files moved to the 202: `api-auth-endpoints`, `auth-throttle` (now mocks `RegistrationService`), `permissions`, `mitgliederverwaltung` and `security-google-link`. Those that sign in confirm the account in the database first.
- Vitest:
  - `RegisterView` shows the inbox state;
  - `VerifyEmailView` (4 cases);
  - `LoginView` gives the 403 code its own message and keeps other 403s generic.
- Cypress `email-confirmation.cy.js` (4, backend stubbed): run green against a local Vite server.

**Test review:**
- The first version of the foreign-token case only used tokens of another purpose, so a missing signature check survived. A confirmation link signed for another address was added.
- Mutations, all caught:
  - backend: 409 for a taken e-mail; no login check; no signature check; created confirmed; the reset doesn't confirm; Google doesn't confirm;
  - frontend: the login message; the inbox state; errors shown as success.

**Checks:** backend unit 946/946, e2e 371/371, lint, type check, knip, dependency-cruiser; frontend Vitest 1237/1237, lint, knip.

## 2026-12-14 – SR11: Uploads route and mentions (L5, L6)

**Done:**
- L5:
  - `app.setup.ts` no longer serves `UPLOAD_DIR` under `/api/uploads/`. Before, the route went out without a login, also after access was withdrawn.
  - Documents stored as files are read only through the checked `GET /documents/:id/download`.
  - `toDocumentView` leaves `file_path` out of every answer.
- L6: `CommentsService` mails a mentioned user only if they see the task (`TaskVisibilityService.isVisible`; Admin and Superuser see all). Before, a mention sent anyone the task's title and the comment from the school's sender address.

**Tests:**
- e2e `test/security-uploads-mentions.e2e-spec.ts` (4):
  - an old document as a file under `UPLOAD_DIR` gets 404 under `/api/uploads/`, with and without a login;
  - its name is in no answer (detail, list);
  - it still downloads through the checked route, with the same content;
  - a comment mentioning a member and a student who doesn't see the task mails only the member, and the student gets no mail and no notification.
- Red on the old code: 3 of 4 failed (the download was green before and after).
- Unit: `comments.service.mails.spec.ts` sends no mention mail to someone who doesn't see the task.

**Test review:**
- The outbox keeps the mails of earlier runs, so a fixed task title could pass on an old mail. The new test and `task-comments.e2e-spec.ts` now use a title that is unique per run.
- `task-comments` had passed only on such a stale mail: its mentioned student didn't see the task. The student is now a member, and the test fails without the membership (checked).
- Mutations, all caught:
  - the static route back;
  - `file_path` in the answers;
  - mentions to anyone.

**Checks:** backend unit 947/947, e2e 375/375, lint, type check, knip, dependency-cruiser. No frontend change (it used neither `/api/uploads/` nor a document's `file_path`).

## 2026-12-14 – SR12: Small ones (L8, L9, L11)

**Done:**
- L8: `utils/legacySession.js` removes the session keys from before #149 (`authToken`, `refreshToken`, `userId`, `userRole`) from `localStorage`. The auth store calls it when it is created, so at every start.
- L9:
  - A login from another site is refused by `ForeignOriginMiddleware` on `POST /auth/login`, before every guard.
  - In the handler, the check came after `LocalAuthGuard` and after the global throttler. A foreign page could run bcrypt and use up the login throttle of the victim's address with the victim's own browser.
  - The password change keeps its check in the handler: it needs a login anyway.
- L11:
  - Swagger UI at `/api` is set up only outside production, or with `ENABLE_SWAGGER=true`.
  - The flag is documented in both `.env` examples and passed in `docker-compose.prod.yml` (default `false`).
  - `https-redirect.e2e-spec.ts` now checks `/api/health` instead of `/api`.
- L10 was done with SR4 (the nginx security headers).

**Tests:**
- e2e `test/security-login-origin-swagger.e2e-spec.ts` (3):
  - four logins from another origin with a wrong password, and one marked `Sec-Fetch-Site: cross-site`, all get 403. After them the real frontend still signs in, so the throttle was untouched;
  - Swagger gets 404 in production;
  - Swagger gets 200 in production with the flag, and outside production.
- Red on the old code: 2 of 3 failed. The login got 401 instead of 403, so bcrypt ran first; Swagger was served in production.
- Unit: `foreign-origin.middleware.spec.ts`; the controller spec keeps the password change's check.
- Vitest:
  - `legacySession.spec.js`;
  - `authStore.spec.js`: a store created over an old session leaves `localStorage` empty.

**Test review:**
- Mutations, all caught:
  - backend: no middleware; Swagger always on; the flag ignored;
  - frontend: no cleanup in the store.
- The test sets the environment only while the app is configured and restores it afterwards (like `https-redirect`).

**Checks:** backend unit 949/949, e2e 378/378, lint, type check, knip, dependency-cruiser, `docker compose config`; frontend Vitest 1240/1240, lint, knip.

## 2026-12-14 – SR13: Docs and full run

**Done:**
- `SECURITY_REVIEW.md` has a status table: every finding with its fix and milestone. L7 and L12 stay open.
- README (en/de):
  - a section on the access rules from the review: registration with confirmation, Google linking, task rights, documents, mentions, Superuser accounts, roles, live connections, headers;
  - Swagger in production;
  - the login's origin check before the password.
- `backend/README.md`: Swagger in production, registration with confirmation.
- `THESIS_ALIGNMENT.md`: notes on T02, T09, T49, T65, T76, T90, T96, T98, T128.
  - T98 deviates on purpose: the thesis says an accepted registration answers `201 Created`; it is `202 Accepted` since SR10 (decision S8). The throttle the claim is about is unchanged.
- L12 became issue #176: the newest major versions (NestJS 12, `nodemailer` 10, Prisma 7.10, `axios`, `vue`), fixing whatever they break. The thesis is graded long ago, so the larger upgrade is fine.

**Found in the full run:**
- `act -j backend-tests` failed on the coverage threshold of `auth.service.ts`: branches 88.23 % of 90 %.
  - SR7 had added four constructor parameters, and each adds two branches of decorator metadata.
  - Two real branches had no test. Both are now tested in `auth.service.google.spec.ts`:
    - the 401 when a new Google account can't be read back;
    - the role `student` for an account without roles.
- `act -j backend-e2e` couldn't start while the local test database held port 5433. It was stopped for the run and started again afterwards.

**Checks (`act`, every job):**

| Job | Result |
|---|---|
| `frontend-tests` | passed |
| `backend-tests` | 951/951, coverage thresholds met |
| `backend-e2e` | 378/378 |
| `frontend-e2e` | 117/117 in Chrome and in Edge, with `/verify-email` in the accessibility run |
| `restore-drill` | passed |
| `docker` | build and smoke test passed |

## 2026-12-14 – Manual check

**Passed (by the user, against the development database with Mailpit):**
- Registration of a new account: stored unconfirmed with the Student role, and the confirmation mail arrived.
- The link confirmed the address, and the login worked afterwards.
- The two new migrations were applied with `prisma migrate deploy`, without a reset. Existing accounts kept signing in, and the stored document types were rewritten from the extension.

**Found and fixed:** a username of 5 characters did nothing on "Konto erstellen".
- The form relied on the browser's validation bubble, and the password manager's pop-up covered it.
- `maxlength` cut long input off without a word.
- Now `RegisterView` checks the server's rules itself (`novalidate`):
  - a message at each wrong field, for too short and too long;
  - `aria-invalid` on the field, and the first wrong field gets the focus;
  - the message goes away once the field is fixed.
- Tests:
  - Cypress `register-validation.cy.js` (4): red on the old form;
  - two Vitest cases in `RegisterView.spec.js`.
- Mutations, all caught:
  - sending despite the messages;
  - messages that never clear;
  - no focus;
  - `maxlength` back;
  - no `aria-invalid`.
- A first run of "messages that never clear" survived only because Vite still served the old module. Repeated after Vite had reloaded, it was caught.

**Checks:** Vitest 1242/1242, lint, knip; `act -j frontend-e2e` (Chrome) 121/121.

## 2026-12-14 – L7: the old Google OAuth client

- The client in the git history (`1020302007744-mn725ib7…`, project `effsync`) is not the one EffSync uses: the client id and the secret in `backend/.env` are different, compared without printing them.
- No file in the repo and no `.env` refers to it any more.
- It was made in the Google account of a former team member, so only she can delete it or rotate its secret.
- **Decision:** accepted as a low risk. With it, someone could only ask Google users for consent under that old project's name, and EffSync's sign-in doesn't depend on it.
- Rewriting the history wouldn't help: existing clones keep it.
- The local, git-ignored copy `documents/client_secret_1020302007744-….json` is deleted.
