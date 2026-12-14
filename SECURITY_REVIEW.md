# Security review (#174)

- **Branch:** `174-complete-security-review` (same as `development` at 078ac4d5), 2026-12-12.
- **Scope:** the whole code base, not one diff.
  - Backend (all seven contexts and `shared/`).
  - Frontend.
  - nginx, Dockerfiles, Compose, the scripts and CI.
  - The public git history.
  - `npm audit`.
- **Method:**
  - A read-only code review from three angles:
    - identity and access
    - data access and IDOR
    - frontend and infrastructure
  - Every finding below the line "Findings" was then attacked live: a backend built from this branch, run on port 3001 against the throwaway test database (`effsynv_test`, dev seed). The development database was not touched.
  - The test traces are kept with each finding.
- **Nothing was fixed during the review.** The fixes came afterwards, one commit per milestone, following [SECURITY_GOALS.md](SECURITY_GOALS.md); the status below says where each one is.

## Status (2026-12-14)

Each fix has a test that replays the attack. That test failed on the old code and passes now, and a mutation check showed that it fails again without the fix. Details and test names are in [SECURITY_PROGRESS.md](SECURITY_PROGRESS.md).

| # | Status | Milestone |
|---|---|---|
| Vuln 1 | Fixed: a PATCH changes only the room's name | SR2 |
| Vuln 2 | Fixed: schedules give the students' names only; the database client leaves out password hash and Google id everywhere | SR1 |
| Vuln 3 | Fixed: the stored type comes from the extension, the content must match it, downloads are sandboxed, the preview allows PDF, images and text only; the SPA has a CSP | SR4 |
| Vuln 4 | Fixed: the route is gone; a task's documents only come through the documents' access rules | SR3 |
| Vuln 5 | Fixed: graded rights (decision S1) | SR5 |
| Vuln 6 | Fixed: a socket belongs to a session and ends with it and with its token | SR6 |
| Vuln 7 | Fixed: linking Google clears the password and ends the sessions and the 2FA | SR7 |
| L1 | Fixed: only a Superuser changes 2FA, permissions or roles of a Superuser | SR9 |
| L2 | Fixed: the role comes from the database on every request | SR9 |
| L3 | Fixed: registration with e-mail confirmation (decision S8) | SR10 |
| L4 | Fixed: the parent comes as id and title only | SR3 |
| L5 | Fixed: no static uploads route; `file_path` is in no answer | SR11 |
| L6 | Fixed: a mention reaches only who sees the task | SR11 |
| L7 | **Accepted, low risk:** the leaked client belongs to a former team member's Google project (`effsync`, number `1020302007744`). EffSync uses another client, and nothing in the repo refers to the old one. Only its owner can delete it. The local copy of the file is removed. | – |
| L8 | Fixed: the frontend removes the old keys at start | SR12 |
| L9 | Fixed: the check runs as middleware before the guards | SR12 |
| L10 | Fixed: nginx sends CSP, `X-Frame-Options`, `nosniff` and more | SR4 |
| L11 | Fixed: Swagger only outside production or with `ENABLE_SWAGGER=true` | SR12 |
| L12 | Fixed in #176: every package on its newest major; `npm audit --omit=dev` finds nothing in the frontend. **Stays in the backend:** `effect` (high, ReDoS), pinned by Prisma 7.10's CLI config loader and reached by no user input, until the next stable Prisma release (`DEPS_PROGRESS.md`, DU3) | #176 |
| Policy question | Decided: teachers see a task's documents only if they see the task (decision S3) | SR8 |

## Summary

| # | Finding | Severity | Verified |
|---|---|---|---|
| 1 | A student takes over task, class and direct chats by editing their own room | HIGH | live |
| 2 | `GET /schedules/:id` sends students' `password_hash`, e-mail and Google id | HIGH | live |
| 3 | Stored XSS through uploads, leading to a session takeover of teachers and admins | HIGH | backend live, frontend from the code |
| 4 | `GET /tasks/:id/documents` gives every task participant all submissions, grades and file bytes | HIGH | live |
| 5 | `PATCH /tasks/:id` has no ownership check; a read-only member takes over a teacher's task | HIGH | live |
| 6 | WebSocket sessions survive a password change, logout and token expiry | MEDIUM | live |
| 7 | Account pre-hijacking: Google sign-in links to an account that someone else registered | MEDIUM | code |

Below the line there are 12 further, lower findings, then a list of what was checked and found safe.

---

## Findings

# Vuln 1: Authorization bypass / mass assignment: `backend/src/contexts/communication/presentation/chat-rooms.controller.ts:138-146`

* **Severity:** High
* **Category:** `authorization_bypass` (mass assignment, IDOR)
* **Description:**
  * `PATCH /api/chat-rooms/:id` needs only the room's creator. It passes the whole `UpdateChatRoomDto` on, and that DTO is `PartialType(CreateChatRoomDto)` (`dto/update-chat-room.dto.ts:3`). So the whitelist lets `task_id`, `class_id`, `is_private` and `direct_chat_hash` through (`dto/create-chat-room.dto.ts:5-8`).
  * `ChatRoomsService.updateRoom` (`application/chat-rooms.service.ts:191`) types its input as `{ name?: string }`, but that is only a TypeScript type. The repository writes the object as is (`infrastructure/persistence/prisma-chat-room.repository.ts:240-241`).
  * `create()` deliberately clears these fields, "so nobody takes over a task's or class's chat with a room of their own". PATCH undoes exactly that.
  * Later, `openLinked` / `openDirect` find the room by `task_id`, `class_id` or the hash and add the people opening the chat to it. The attacker is still the room's creator and a member.
  * Nothing checks that the attacker can see the task or belongs to the class.
* **Exploit scenario (tested as student `ffuchs`, id 7):**
  1. A teacher creates task 26. The student can't see it: `GET /api/tasks/26` returns 404.
  2. `POST /api/chat-rooms {"name":"innocent"}` returns room 7.
  3. `PATCH /api/chat-rooms/7 {"task_id":26,"is_private":false}` returns 200.
  4. The teacher opens the task chat: `POST /api/chat-rooms/task/26` returns 201 with room **7**, the attacker's room.
  5. The same works for a direct chat between two other people:
     1. `PATCH /api/chat-rooms/9 {"direct_chat_hash":"direct_2_8"}` returns 200.
     2. Teacher 2 opens the direct chat with student 8 and lands in room 9.
     3. The teacher writes "Hallo Lena, deine Note ist 4 – privat!".
     4. `GET /api/chat-rooms/9/messages` as the attacker returns this message.
  6. Live `chat:new` events and documents attached in the room reach the attacker as well. As creator, the attacker can also remove members or delete the room.
* **Recommendation:**
  * Give PATCH its own DTO with only `name`.
  * In `updateRoom` / `update`, write `{ name }` explicitly.
  * Add an e2e test that PATCH ignores the link fields and the hash.
  * Check existing data for rooms whose `task_id`, `class_id` or `direct_chat_hash` was set by PATCH, for example a direct chat hash that doesn't match the room's members.

# Vuln 2: Data exposure: `backend/src/contexts/school-organization/infrastructure/persistence/prisma-schedule.repository.ts:63`

* **Severity:** High
* **Category:** `data_exposure` (credential material, PII)
* **Description:**
  * `findDetailed` loads `classes → students → users: true` without a `select`. Every column of `users` goes into the answer of `GET /api/schedules/:id` (`presentation/schedules.controller.ts:62-66`):
    * `password_hash`
    * `google_id`
    * `email`, `username`
    * timestamps
  * The route only needs `view_schedules`, and students have it by default.
  * There is no Prisma `omit` and no serializing interceptor anywhere.
  * All other nested `users` includes use a `select`; this is the only one that doesn't.
* **Exploit scenario (tested as student `ffuchs`):**
  1. `GET /api/schedules` lists the ids 1–10.
  2. `GET /api/schedules/10` returns 200 with 13 students and the keys `user_id,firstname,lastname,email,username,password_hash,google_id,created_at,updated_at`. The hashes start with `$2b$12$…`.
  3. Passwords need only 7 characters, so weak ones fall to an offline attack (hashcat mode 3200). The attacker then signs in as those students, unless they have 2FA on.
* **Recommendation:**
  * Use `users: { select: { user_id, firstname, lastname, username } }`, the same `PERSON` select as `prisma-class.repository.ts`.
  * As defence in depth, set a global Prisma `omit: { users: { password_hash: true, google_id: true } }` in `PrismaService`.
  * Add an e2e assertion that no answer contains `password_hash`.

# Vuln 3: Stored XSS: `backend/src/contexts/documents-notes/application/document-uploads.service.ts:76`

* **Severity:** High
* **Category:** `stored_xss`, leading to session takeover
* **Description:**
  * **Upload:** the stored `mime_type` is `detectedMime || mimeType`, and `mimeType` is the multipart part's `Content-Type`, chosen by the client.
    * The magic-byte inspector (`shared/infrastructure/files/magic-byte-file-inspector.ts`) only recognises PDF, PNG, JPEG, GIF, WebP and BMP. For anything else `detectedMime` is `null`, and `contentContradictsExtension` (`domain/file-type.ts`) lets it through.
    * Even a `.png` whose content is SVG is accepted.
  * **Download:** sends this type back (`presentation/documents.controller.ts:163`).
  * **Frontend:**
    * It fetches the file as a blob (`responseType: 'blob'`, `src/api/documents.js:59-60`), whose type is the answer's `Content-Type`.
    * `isPreviewable` allows every `text/*` and `image/*` (`src/components/documents/documentFiles.js:12, 29-31`).
    * `openBlob` opens `URL.createObjectURL(blob)` in a new tab (`documentFiles.js:104-106`).
    * `TaskSubmissions.vue:72` does this for every submission, without even the `isPreviewable` check. `DocumentView.vue:183-189` does it for "previewable" types.
  * **Why the script runs:**
    * A `blob:` URL has the app's origin.
    * The SPA served by nginx has no CSP, and a `blob:` document inherits its creator's policy.
    * `Content-Disposition: attachment` and `nosniff` don't help, because the file is not navigated to; it comes through XHR.
    * `opener = null` doesn't help either.
* **Exploit scenario:**
  1. Student `ffuchs` sends `POST /api/documents/upload` with `taskId=27` and a file part `filename="abgabe.txt"`, `Content-Type: text/html`, content `<script>…</script>`. The answer is 201 with `mime_type: "text/html"`. All staff get an upload notification.
  2. The teacher downloads it: `GET /api/documents/12/download` returns 200 with `Content-Type: text/html`.
  3. In the app, the teacher clicks the submission. A tab opens on `blob:https://effsync…/…` and the script runs in the EffSync origin.
  4. The script calls `fetch('/api/auth/refresh', {method:'POST', credentials:'include'})`:
     * the httpOnly cookie is sent, because the request is same-site and its path is `/api/auth`;
     * `Origin` equals `FRONTEND_URL`, so the Origin check passes;
     * the answer contains a fresh access token.
  5. The script sends the token to the attacker, who now acts as the teacher, Admin or Superuser through the API.
  6. Tested: `bild.png` with `image/svg+xml` content was also accepted (201, `mime_type: "image/svg+xml"`). The frontend step was checked from the code, not in a browser.
* **Recommendation:**
  * **Backend:**
    * Never store the client's MIME type. Derive it from the allow-listed extension (`EXPECTED_MIME_BY_EXTENSION[ext][0]`) and the magic bytes.
    * Force `text/plain; charset=utf-8` for txt, md and csv.
    * Reject content that sniffs as HTML or SVG.
    * Add `Content-Security-Policy: sandbox` to downloads.
    * Clean up existing `documents.mime_type` values that are not on the allow-list.
  * **Frontend:**
    * Only open blobs whose type is on a strict allow-list (pdf, png, jpeg, gif, webp, text/plain), and rebuild the blob with that type. Everything else is downloaded.
    * Do the same in `TaskSubmissions.vue`.
  * **nginx:** add a strict CSP for the SPA (`default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'`).

# Vuln 4: Data exposure / IDOR: `backend/src/contexts/task-management/infrastructure/persistence/prisma-task.repository.ts:418`

* **Severity:** High
* **Category:** `data_exposure`, `idor`
* **Description:**
  * `GET /api/tasks/:id/documents` (`presentation/task.controller.ts:247`) is only behind `TaskVisibilityGuard`, so it is open to the creator, assignees, members and anyone who sees an ancestor.
  * It returns the raw `documents` rows of every linked document (`include: { documents: true }`):
    * `file_blob`, the whole file as JSON
    * `grade`, `feedback`, `graded_by`
    * `added_by`, `file_path`
  * The documents context forbids exactly this:
    * Students only see their own or shared documents in `GET /documents?task_id=`.
    * `/documents/by-task/:taskId` is for staff and the creator only.
    * `assertAccess` guards the download.
* **Exploit scenario (tested):**
  1. Teacher `alehrerin` creates task 27 and adds the students `ffuchs` and `lgruber` as members.
  2. `lgruber` uploads `lena.txt` with `taskId=27`.
  3. The teacher grades it: "4", "Schwach, bitte nachholen".
  4. `ffuchs` calls:
     * `GET /api/documents/11`: 403. `GET /api/documents/11/download`: 403. The documents context protects the file correctly.
     * `GET /api/tasks/27/documents`: 200, with `grade: "4"`, `feedback: "Schwach, bitte nachholen"` and `file_blob: {"0":76,"1":101,…}`. Those bytes are the file's content, "Lenas Abgabe: geheime Lösung".
* **Recommendation:**
  * Remove the route, or route it through `DocumentQueriesService.findAll(userId, role, taskId)`.
  * Never return `file_blob`; select explicit fields.

# Vuln 5: Authorization bypass: `backend/src/contexts/task-management/application/task.service.ts:232`

* **Severity:** High
* **Category:** `authorization_bypass`, privilege escalation
* **Description:**
  * `PATCH /api/tasks/:id` (`presentation/task.controller.ts:186`) checks only:
    * visibility (the guard)
    * `edit_tasks`, which students have
    * `mayChangeLockedTask`
  * There is no creator check, no WRITE flag check and no field restriction. So every participant, including a member with READ only, can change every field: title, description, deadline, status (which completes all subtasks), progress, `assigned_to` and `parent_task_id`.
  * This bypasses:
    * the creator-only rule of `GET /tasks/:id/can-edit`;
    * the teacher-or-creator rule of `/deadline-unlock`;
    * decision F2 ("editing or deleting others' tasks stays limited by the ownership checks").
  * Moving the task under one of the attacker's own tasks gives the attacker RWX on it through `effectiveTaskFlags`.
* **Exploit scenario (tested as `ffuchs`, a member of the teacher's task 27 with flags 4 = READ):**
  1. `GET /api/tasks/27/can-edit` returns `false`.
  2. `PATCH /api/tasks/27 {"title":"… (von ffuchs geändert)","deadline":"2031-06-30T10:00:00Z","assigned_to":7}` returns 200. All three fields changed.
  3. `POST /api/tasks {"title":"PT ffuchs root",…}` returns the attacker's own task 28.
  4. `PATCH /api/tasks/27 {"parent_task_id":28}` returns 200.
  5. `GET /api/tasks/27/members/check-permission` returns `permission_flags: 7`, which is RWX.
  6. `PATCH /api/tasks/27/members/8 {"flags":0}` returns 200: the attacker took the classmate's rights away.
  7. Combined with Vuln 4, the attacker can expose the task, with all submissions, to anyone in their own project.
* **Recommendation:**
  * Require the creator, a privileged role or the task-level WRITE flag for PATCH.
  * Give assignees and members a narrow path for status and progress only.
  * Allow `deadline`, `assigned_to` and `parent_task_id` only for the creator or staff.
  * When moving a task, require WRITE on the task being moved, not only on the new parent.

# Vuln 6: Session management: `backend/src/shared/infrastructure/realtime/socket-io-realtime.ts:44`

* **Severity:** Medium
* **Category:** `session_management`
* **Description:**
  * The access token is only checked in `handleConnection`.
  * Nothing stores its `exp` or disconnects the socket when it expires.
  * Password change, password reset, enabling 2FA, `DELETE /auth/sessions/:id` and account deletion never call `disconnectSockets`. The only `disconnect()` calls are in the handshake.
  * Socket events (`chat:send`, `chat:edit`, `delete:room`, `invite:room`) act as `client.data.user` without checking again.
  * The comment in `frontend/src/api/socketAuth.js` says the gateway "drops a connection with an expired one", which is not true.
* **Exploit scenario (tested):**
  1. The attacker has a victim's access token for a short time, for example from a shared PC, a logged header or Vuln 3.
  2. They connect: `io(url, { auth: { token } })`.
  3. The victim changes the password: `POST /api/auth/change-password` returns 201.
  4. The socket stays connected (`connected: true`) and still receives `notification:new` for the victim's chats.
  5. `emit("chat:send", {roomId: 9, message: "gesendet über alten Socket"})` creates a message as the victim (user 8).
  6. Without a timer, this lasts until the connection drops.
* **Recommendation:**
  * Store `exp` on the socket and `disconnect(true)` when it passes. The frontend already reconnects with a fresh token.
  * On every session revocation, call `server.in(userChannel(userId)).disconnectSockets(true)`.
  * Optionally check the user again in the write handlers.

# Vuln 7: Account pre-hijacking: `backend/src/contexts/identity-access/application/auth.service.ts:76-84`

* **Severity:** Medium
* **Category:** `authentication_bypass` (account takeover)
* **Description:**
  * `POST /api/auth/register` (`presentation/auth.controller.ts:68-72`) is public and creates a Student account for any e-mail address, without proving the registrant owns it.
  * When the real owner later signs in with Google (`email_verified`), `signInWithGoogle` finds the account by e-mail and only sets `google_id` (`prisma-user.repository.ts:101-105`). It does not:
    * clear the attacker's `password_hash`;
    * revoke sessions;
    * reset 2FA.
* **Exploit scenario:**
  1. The attacker sends `POST /api/auth/register {"email":"new.teacher@school.at","username":"nteacher1","password":"Attacker!1",…}`.
  2. The new teacher signs in with Google and works in this account.
  3. An Admin gives it the Teacher role.
  4. The attacker keeps signing in with `nteacher1` / `Attacker!1` and has every right of the account: grades, documents and chats.
  5. The victim uses Google, so they never change the password and nothing locks the attacker out.
* **Recommendation:**
  * Don't link automatically to an account that has a password and an unverified e-mail. Link only from the profile after the password has been entered.
  * At minimum, when linking: set `password_hash = null`, revoke all refresh tokens and reset 2FA.
  * Long term: e-mail verification at registration, or switch registration off when schools create the accounts.

---

## Further findings (lower severity or confidence below 8)

These were not tested live unless stated. Each one is worth a fix, but none is an immediate break-in on its own.

| # | Finding | Where | Severity |
|---|---|---|---|
| L1 | An Admin can reset a **Superuser's** 2FA, add or remove their direct permissions and remove other roles from them. Only `update` and `remove` call `assertMayManageAccount`. With the Superuser's password, the Admin then signs in without TOTP and reaches the Superuser-only role editor. | `presentation/users.controller.ts:270` → `two-factor.service.ts:105`; `users.service.ts:247, 290, 342` | Low–Medium |
| L2 | `JwtStrategy` prefers the token's role claim (`payload.role \|\| primaryRole`). `DocumentAccessService` and `chat-messages.service.ts` trust it, so a demoted teacher keeps staff rights on documents until the token expires (at most 15 min). | `identity-access/infrastructure/security/jwt.strategy.ts:42` | Low |
| L3 | `POST /auth/register` answers 409 for an existing e-mail or username, while login and forgot-password deliberately don't reveal accounts. This is user enumeration, limited to 3 per minute per IP. | `identity-access/application/account-uniqueness.ts:13-21` | Low |
| L4 | Task reads include the whole parent row (`tasks: true`). Someone who only sees a subtask gets the parent's title, description, deadline and creator. | `prisma-task.repository.ts:27` | Low |
| L5 | `/api/uploads/` serves `UPLOAD_DIR` without authentication. Old documents with `file_path` stay downloadable after access is withdrawn, and `file_path` is in the answers (`document-view.ts:44-53`, Vuln 4). The names are UUIDs. | `app.setup.ts:53` | Low |
| L6 | @mentions send a notification and an e-mail with the task title and the comment text to **any** user, even one who can't see the task. This can be used for spam or phishing through the school's sender address. The content is HTML-escaped. | `task-management/application/comments.service.ts:63-121` | Low |
| L7 | An old Google OAuth client secret is in the **public** git history: commit `947d5447`, path `documents/client_secret_1020302007744-….json` (`GOCSPX…swUD`), removed in `c7b5b677`. The current `.env` uses another client (checked by comparing hashes). Delete that client in Google Cloud or rotate its secret. Rewriting the history doesn't help against existing clones. | git history | Medium if the client still exists, otherwise none |
| L8 | `authStore.js` never removes the old `localStorage` keys from before #149 (`authToken`, `refreshToken`, `userId`, `userRole`). Old browsers keep an old JWT and a revoked refresh token there, readable by any script on the origin. | `frontend/src/stores/authStore.js` | Low |
| L9 | The login's Origin check runs after `LocalAuthGuard`. A cross-site POST still runs bcrypt and uses up the login throttle before the 403. | `identity-access/presentation/auth.controller.ts` (login) | Low |
| L10 | The SPA in `frontend/nginx.conf` has no CSP, no `X-Frame-Options`/`frame-ancestors` and no `nosniff`. A CSP would block Vuln 3. Without a frame block, clickjacking is possible. | `frontend/nginx.conf` | Low (hardening) |
| L11 | Swagger UI is reachable at `/api` in production. It only documents the public repository, but it is a free map of the API. | `backend/src/app.setup.ts` | Info |
| L12 | `npm audit --omit=dev`: backend 2 critical / 26 high, frontend 11 high. None is reachable: `proxy-addr` doesn't apply because `trust proxy` is a hop count; the nodemailer findings need `raw`/OAuth2, which aren't used; the rest is DoS or tooling only. Still, update `@nestjs/*`, `multer`, `nodemailer`, `axios` and `socket.io`. | `package-lock.json` | Info |

### Policy question (not a vulnerability)

Teachers read **all** documents and grades, including documents linked to students' private tasks (`document-access.service.ts:65-67`, `document-queries.service.ts:104`). The tasks themselves are hidden from teachers (decision I5/B3: "a student's private tasks stay private"). The two rules contradict each other, so the intended policy needs a decision.

---

## Checked and found safe

- **Tokens:**
  - Access, 2FA challenge and reset tokens use separate keys and check `purpose`.
  - Reset tokens are bound to the password hash, so they are single-use.
  - `alg:none` and algorithm confusion are not possible.
  - `ignoreExpiration` is false.
- **2FA:**
  - It can't be skipped through Google, refresh, the password reset or the password change.
  - Challenge reuse and TOTP replay are blocked, with a lockout after 5 failures.
  - The TOTP secret is stored with AES-256-GCM.
- **Refresh cookie:**
  - httpOnly, `SameSite=Strict`, `Path=/api/auth`, `Secure` in production.
  - Only a hash is stored; rotation uses a lock.
  - Refresh, logout, login, 2FA and the password change check `Origin` / `Sec-Fetch-Site`, and `Origin: null` is refused.
- **OAuth state:** a 32-byte random value, compared in constant time and used once. The mode comes from the cookie.
- **Guards:**
  - Every handler has `@Permissions`, and an empty list fails closed.
  - Roles and permissions are read from the DB on every request.
  - There is no "first user becomes admin" path.
  - The bootstrap refuses the example password.
- **Mass assignment elsewhere:** the global `ValidationPipe` uses `whitelist` and `forbidNonWhitelisted`. Self-service profiles change only the name. Only a Superuser can give the Superuser role.
- **SQL:**
  - All `$queryRaw` / `$executeRaw` calls are tagged templates or `Prisma.sql` / `Prisma.join`.
  - `Prisma.raw` is only used for ORDER BY, with a key from a double allow-list.
  - LIKE wildcards are escaped. There is no `$queryRawUnsafe`.
- **Tasks:**
  - Create ignores `created_by`.
  - Templates are owner-only.
  - Comments: edit and delete check the author and the task.
  - Grade remarks are staff-only.
  - The audit log is for privileged users only.
- **Chat (apart from Vuln 1):**
  - The sender comes from the token.
  - Members only for read, send and `join:room`.
  - Edit and delete need the author.
  - Attachments must be readable by the sender.
  - `create()` clears the link fields.
- **Documents (apart from Vuln 3/4):**
  - `assertAccess` guards read and download.
  - `Content-Disposition` uses RFC 5987 encoding.
  - Names are cleaned, and storage paths come only from the DB.
  - Grading needs a role and is refused for one's own document.
  - The extension check uses the last, lower-cased extension.
- **Notes, notifications, reporting:**
  - Notes are scoped by `created_by`, notifications by `user_id` (404 otherwise).
  - Every metric goes through `TaskVisibilityService.scopeFor`.
- **Mails:** all user text goes through `escapeHtml`. Links come from `FRONTEND_URL`, not the Host header, and the reset token sits in the fragment.
- **Frontend:**
  - No `v-html`, `innerHTML` or `eval` anywhere.
  - No open redirect.
  - Tokens are kept only in memory.
  - The service worker never caches `/api` or `/socket.io`.
  - Avatars are typed by magic bytes only.
- **Infrastructure:**
  - Both images run as non-root.
  - `.dockerignore` excludes `.env*`.
  - The backend and the database have no published ports, and nginx binds to `127.0.0.1`.
  - The backup and restore scripts are quoted, have `umask 077` and use `PGPASSWORD`, not the command line.
  - CI has no `pull_request_target` and no secrets.
- **Git history:** apart from L7, only placeholders and test values. The current `.env` secrets match no committed value.

## Traces of the live test

All test data lives only in the test database `effsynv_test`; the next `migrate reset` of the e2e tests removes it:

- tasks 26–28
- rooms 7 and 9
- documents 11–13
- `lgruber`'s changed password

The test backend has been stopped.
