# Security Goals – EffSync

Issue #174, branch `174-complete-security-review` (from `development` at `078ac4d`). Date: 2026-12-13.

The findings of [SECURITY_REVIEW.md](SECURITY_REVIEW.md) get fixed, one at a time. Progress is logged in [SECURITY_PROGRESS.md](SECURITY_PROGRESS.md).

Status: **decisions made 2026-12-13 (S1–S10 below). SR1–SR12 done; SR13 done except your manual check.**

## Workflow

For each finding, in this loop until it is fixed:

1. **Red:** write a test that replays the attack from the review. It must fail on the current code.
2. **Fix:** make the change.
3. **Green:** the test passes.
4. **Review the test file:**
   - Does it really perform the attack?
   - Does it assert the status and the fields that matter?
   - Could it pass for the wrong reason?
   - Does it fail again when the fix is reverted (mutation check)?
5. **Checks:** unit tests, the e2e tests of the touched area, lint, type check, knip.
6. **Commit:** one local commit per finding. Nothing is pushed without a yes.

## Decisions (2026-12-13)

| # | Question | Decision |
|---|---|---|
| S1 | Who may change a task (Vuln 5) | **Graded.** The creator, privileged roles and members with W may change everything. Assignees and members without W may only set `status` and `progress`. `deadline`, `assigned_to` and `parent_task_id` only the creator or privileged roles. Moving a task needs W on the task itself as well. |
| S2 | Registration (Vuln 7) | **Stays open.** Linking Google to an existing account clears its password, revokes its sessions and resets its 2FA. |
| S3 | Teachers and documents of students' private tasks | **Hidden.** Teachers see a task's documents only if they see the task. Documents without a task, their own documents and shared ones stay as they are. Admin and Superuser still see everything. |
| S4 | Swagger in production | **Off**, unless `ENABLE_SWAGGER=true`. |
| S5 | Lower findings | **All** (L1–L6, L8–L11). L7 is yours: delete or rotate the old Google client in the Google Cloud Console. L12 (`npm` updates) becomes its own issue. |
| S6 | Preview in the browser (Vuln 3) | PDF, PNG, JPEG, GIF, WebP and BMP open in a tab. TXT, MD and CSV open as `text/plain`. Everything else is downloaded. |
| S7 | Delivery | One PR, one commit per finding. |
| S8 | L3 (registration reveals e-mails) | **E-mail confirmation.** Details in SR10. |
| S9 | Live test data | Only in the test database, never in the development database. |
| S10 | Existing data | A migration cleans up `documents.mime_type`. Chat rooms changed by Vuln 1 can only exist where the attack was used, so there is no data fix. |

## Milestones

### SR1 – Schedules leak password hashes (Vuln 2)

- [x] e2e: as a student, `GET /api/schedules/:id` of a schedule with classes contains no `password_hash`, `google_id` or `email` (red first).
- [x] `findDetailed`: `users` with the `PERSON` select.
- [x] Defence in depth: a global Prisma `omit` for `users.password_hash` and `users.google_id`. Places that need them ask for them explicitly.
- [x] Unit tests and e2e for login, password change and Google sign-in still pass.

### SR2 – Taking over chats through PATCH (Vuln 1)

- [x] e2e: a student's `PATCH /api/chat-rooms/:id` with `task_id`, `class_id`, `is_private` or `direct_chat_hash` is refused (400 through `forbidNonWhitelisted`). Opening the task chat or the direct chat afterwards does not end up in the attacker's room.
- [x] Its own `UpdateChatRoomDto` with only `name`; the service and the repository write `{ name }`.

### SR3 – `GET /tasks/:id/documents` and the parent row (Vuln 4, L4)

- [x] e2e: a task member doesn't see another student's submission, grade or file through any task route; `file_blob` is never in a JSON answer.
- [x] Remove `GET /tasks/:id/documents` (the frontend doesn't use it), with its service and repository methods.
- [x] L4: the parent relation in task reads only gives `task_id` and `title`.

### SR4 – Stored XSS through uploads (Vuln 3, L10)

- [x] e2e: an upload `abgabe.txt` with `Content-Type: text/html` is stored as `text/plain`; SVG content as `.png` is refused; the download of text answers `text/plain; charset=utf-8` and carries `Content-Security-Policy: sandbox`.
- [x] Backend: the MIME type comes from the extension and the magic bytes, never from the client. Text types are forced to `text/plain`. Binary image and PDF types must match their magic bytes.
- [x] Migration: existing `documents.mime_type` values that don't fit their extension are set from the extension.
- [x] Frontend: `openBlob` only opens types from the allow-list in S6 and rebuilds the blob with that type, otherwise it downloads. `TaskSubmissions.vue` uses the same check. Vitest for the allow-list.
- [x] nginx: a CSP, `X-Frame-Options: DENY`/`frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` and `Referrer-Policy` for the SPA. The Docker smoke test checks the headers.

### SR5 – Changing other people's tasks (Vuln 5)

- [x] e2e by role, per S1: READ member, assignee, W member, creator, teacher, admin; each allowed and refused field; moving a task under one's own task is refused for anybody without W on it.
- [x] Service: a field-based permission check in `TaskService.update`.
- [x] `GET /tasks/:id/can-edit` gives the same answer as the PATCH rule.
- [x] Frontend: forms only offer the fields the user may change (check the existing code).

### SR6 – Live sockets after sign-out (Vuln 6)

- [x] e2e: after a password change, a session revoke, enabling 2FA or deleting the account, the user's sockets are disconnected; a socket is disconnected when its token expires.
- [x] The gateway stores `exp` and disconnects with a timer.
- [x] A port, so that identity-access can disconnect a user's sockets without depending on infrastructure.
- [x] Fix the comment in `frontend/src/api/socketAuth.js`.

### SR7 – Google linking keeps the attacker's password (Vuln 7)

- [x] e2e/unit: when Google links to an account by e-mail, its `password_hash` is cleared, all refresh tokens are revoked and 2FA is reset; the old password no longer signs in.
- [x] Profile: an account without a password can set one through the password reset (check that the reset works without an old password).

### SR8 – Teachers and documents of private tasks (S3)

- [x] e2e: a teacher doesn't see a student's document linked to a private task the teacher doesn't see (list, `?task_id=`, `/by-task/`, detail, download); an admin does.
- [x] `DocumentAccessService.canReadAll` and `getDocumentsByTask` follow S3 through task visibility.

### SR9 – Admin and Superuser, stale role (L1, L2)

- [x] e2e: an Admin can't reset a Superuser's 2FA, change their direct permissions or remove roles from them (403).
- [x] `assertMayManageAccount` in `resetTwoFactor`, the permission routes and `removeRoleFromUser`.
- [x] L2: `JwtStrategy` takes the role from the database only. e2e: a demoted teacher loses staff access to documents at once.

### SR10 – E-mail confirmation at registration (L3, S8)

- [x] Migration: `users.email_verified_at`. Existing accounts count as confirmed.
- [x] `POST /auth/register` always answers 202 with the same body:
  - the e-mail is free: the account is created unconfirmed, and a confirmation mail with a signed token goes out;
  - the e-mail is taken: the owner gets a notice mail, and no account is created.

  A taken username stays a 409, because usernames are visible in the app anyway.
- [x] `POST /auth/verify-email` confirms with the token. Login refuses an unconfirmed account with its own message.
- [x] Accounts created by admins, the bootstrap and Google count as confirmed. Google on an unconfirmed account confirms it (together with SR7).
- [x] Frontend: the registration says "check your mailbox"; a new page `/verify-email#token=…`; the login shows the message for unconfirmed accounts. Vitest and Cypress.

### SR11 – Uploads route and mentions (L5, L6)

- [x] e2e: `/api/uploads/<file>` is gone (404); `file_path` is in no answer; legacy files are still downloadable through the checked download.
- [x] e2e: a mention of a user who can't see the task sends neither a notification nor a mail.

### SR12 – Small ones (L8, L9, L11)

- [x] L8: the frontend removes the old `localStorage` keys at start. Vitest.
- [x] L9: the login's Origin check runs before `LocalAuthGuard`. e2e: a cross-site login with a wrong password gets 403 and doesn't count against the throttle.
- [x] L11: Swagger only outside production or with `ENABLE_SWAGGER=true`. e2e.

### SR13 – Docs and full run

- [x] `SECURITY_REVIEW.md`: the status of each finding.
- [x] READMEs (en/de), `.env.prod.example` (`ENABLE_SWAGGER`), `THESIS_ALIGNMENT.md`.
- [x] Issue for L12: #176, with the major upgrades (NestJS 12, nodemailer 10) and fixing what they break.
- [x] All checks, including `act` for the CI jobs.
- [ ] Your manual check.
