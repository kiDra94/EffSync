# Progress: findings from the manuals (#179)

Plan and decisions: `FINDINGS_GOALS.md`.

## 2026-12-15 – Plan

Branch `179-fix-manual-findings` from `development` (f17ddbc9, after #181). Decisions D1 (login limits: 20 per IP and minute, configurable; 5 failed sign-ins per account in 15 minutes) and D2 (assignee from the member picker) by the user; the way of working is finding by finding, red → fix → green → review → commit.

## F1 – Reset page lead (finding 3)

- The Google reset callback redirects to `/reset-password#token=…&via=google`; `takeTokensFromHash` returns `via` too and removes it with the fragment.
- The page says "Google hat bestätigt, dass du es bist." only with `via=google`; after the mail link "Wähle ein neues Passwort für dein Konto." (`auth.reset.leadGoogle`, `auth.reset.leadMail`, de and en).
- Tests, red first: controller redirect with `via=google` (Jest); `via` read and removed (Vitest); mail link without the Google text, Google link with it (Vitest). Mutations "always Google" and "never Google" each fail one test.
- Checks: frontend lint, i18n, knip; backend lint, type check.

## F2 – Role names in the app's language (finding 6)

- New `src/utils/roles.js`: `roleLabel(t, name)` gives the text from `role.*` for a role the app knows ("Teacher" → "Lehrer") and the role's own name for any other (a role an admin made); `ROLE_KEYS` lives there once instead of twice (account menu, documents).
- Used where the database names showed: the admin's user list, the roles card (names, the role choice, the remove button's name, the last-holder hint), the role choice of the system configuration and "Meine Rechte".
- Tests, red first: `roles.spec.js` (known roles, language switch, an unknown role, none); the admin list, the roles card, the system configuration and "Meine Rechte" name the roles in German. Two older tests expected the English names and were changed with it. Mutations: the helper giving back the database name fails 7 tests, the list without it 1.
- Checks: lint, i18n, knip.

## F3 – Upload notifications (finding 4)

- A student's upload to a task notifies the staff among the task's creator, assignee and members (`findTaskStaffIds`, new in the document repository); the uploader never. An upload without a task notifies nobody. `findUserIdsWithRoles` left the document repository with it.
- Tests, red first: new `test/upload-notifications.e2e-spec.ts` against the test database: the creator only (not Peter, not the admin, not the student members); the creator and a teacher among the members; nobody without a task. Before the fix all three failed (the admin and Peter were notified). The old unit test that expected every teacher for an upload without a task now expects nobody.
- Mutations: every staff member again fails 2 of 3, the members left out fails 1.
- Manual (de, en, "Abgaben und Bewertungen"): who gets the notification.
- Checks: lint, type check, knip, dependency-cruiser.

## F4 – Teachers delete documents (finding 5)

- `mayDelete`: a teacher deletes their own uploads and the documents of the tasks they created; a graded document stays for everyone but Admin/Superuser, as before. The list of a task's documents (`by-task/:id`) gives `can_delete` by the same rule (it said "only an admin" before), so the bin shows where the route allows it. The refusal reads "Sie dürfen dieses Dokument nicht löschen" (it said "Nur Schüler …").
- Tests, red first: new `test/teacher-document-delete.e2e-spec.ts`: Anna deletes her own upload, Peter can't; Anna deletes Felix's ungraded submission to her task (listed as deletable), Peter can't; a graded submission stays, also for Anna (listed as not deletable). Before the fix the first two failed. Two characterization tests that held the old rule now hold the new one (another teacher's task refused, a graded document of the own task refused; the task list's `can_delete` true for the creator).
- Mutations: without the own uploads, without the task's documents, and a graded document deletable each fail one e2e test.
- Manual (de, en, "Dokumente und Notizen"): who deletes.
- Checks: lint, type check, knip.

## F5 – Login limits (finding 1)

- `AUTH_THROTTLE_LIMIT` (default 20 per IP and minute, `@AuthThrottle()`) on login, registration, password and 2FA routes, read per request; checked at startup (a whole number ≥ 1).
- `LoginAttempts`: 5 failed sign-ins per account in 15 minutes, by user id (username or e-mail alike), an unknown name by itself; 429 `ACCOUNT_LOCKED`, also with the right password; a success resets. The login page says "Zu viele Fehlversuche für dieses Konto. Bitte warte 15 Minuten." (`auth.error.accountLocked`); `httpClient` keeps the 429's answer.
- Tests, red first: `login-attempts.spec.ts`, `auth-throttle.spec.ts`, env validation; e2e `login-limits.e2e-spec.ts` (lock after 5, by name and e-mail, other account fine, unknown name the same) and `auth-throttle.e2e-spec.ts` (limit from the env, 4); Vitest httpClient keeps the answer, LoginView names the lock. Mutations: no lock (2 e2e fail), key by name only (1), env ignored (1).
- Docs: `AUTH_THROTTLE_LIMIT` in `backend/.env.example`, `.env.prod.example`, `docker-compose.prod.yml` and both READMEs; operations manual (security: the table, the account limit, the NAT box; setup: the variable; troubleshooting: both messages); user manual de and en (sign-in, troubleshooting, workflows) with the new message. Docs build and `check:pages --complete` green.

## F6 – 2FA reset button (finding 2)

- `GET /api/users` (the admin's list, `manage_users`) carries `two_factor_enabled` per person, from `user_two_factor.enabled_at`; a setup that was started but never confirmed counts as off, and the secret never leaves the database.
- `UserAccountCard`: the fact "Zwei-Faktor-Anmeldung An/Aus"; "2FA zurücksetzen" only when 2FA is on and not for the own account, with a question; `AdminView` calls `DELETE /api/users/:id/two-factor` through `adminStore.resetTwoFactor`, says "Die Zwei-Faktor-Anmeldung von … ist zurückgesetzt." and reloads the list, or shows the error.
- Tests, red first: e2e `admin-two-factor-list.e2e-spec.ts` (on, unconfirmed off, others off, no secret; off after the reset); Vitest card (fact, button only when allowed and on, question and cancel), AdminView (reset and notice, not for the own account, error), store passes through. Mutations: card ignores 2FA state (1 fails), no question (3), own account too (1), no notice (1); backend row counts as on (1), always on (2).
- Manual: admin page de and en describes the button; operations security page names it before the database command.
- Also: lint (`no-base-to-string`) in the `AUTH_THROTTLE_LIMIT` check and four unused exports from F5 fixed (separate commit).

## F7 – Assignee in the task form (finding 7)

- `TaskForm`: "Zugewiesen an" with "Niemand" and the people of the member picker (`GET /users/for-chat`), also when editing; an assignee who isn't in that list stays, by name. Sent only after a change (a member who saves would get a 403 for it), cleared as `null`; locked for whoever may not plan the task (`taskRights().plan`, #174 SR5), like the deadline.
- `TaskCard` names the assignee ("Zugewiesen an …"); `TaskDetailPanel` has "Zugewiesen an" in its meta list, "–" without one.
- Tests: e2e `task-assignee.e2e-spec.ts` (characterization: set on creation, changed, cleared with `null`; a member gets 403) was green at once, the API already did it. Vitest red first: form (options, new task sends it or not, edit shows it, clearing sends null, unchanged left out, people on edit, assignee outside the list, locked for a member), card, details. Mutations: always sent (2 fail), not locked (1), cleared as 0 (1), no people on edit (1), no fallback (1).
- Manual: tasks page de and en (step 6).

## F8 – Manuals and checks

- Manuals: updated with each finding (F1–F7); docs build and `check:pages -- --complete` green (30 pages, 290 section links, 54 screenshots light and dark). New screenshots (de and en, light and dark) from the test database: the account card with 2FA on and the reset button (a 2FA row set for Felix for the shot only, removed afterwards), the board with the assignee on the cards, the task form at the assignee field, the details with the assignee.
- Backend: lint, `tsc --noEmit`, knip clean; depcruise no violations (348 modules); unit tests 128 suites, 960 tests, coverage 81.56 % lines; e2e 67 suites, 390 tests.
- The full e2e run showed what single runs hid: `auth` and `password-change` counted on the old fixed limit of 3 (now set through `AUTH_THROTTLE_LIMIT=3` in those suites), the cleanups of `teacher-document-delete` and `upload-notifications` deleted before the `task_documents` links, and `admin-two-factor-list` assumed nobody else had 2FA on (now compared with the database). Fixed in a separate commit.
- Frontend: lint, knip, `check:i18n` (1099 keys), `check:colors` clean; Vitest 179 files, 1298 tests; Cypress in Chromium 126/126 (Chrome and Edge aren't installed on this machine).
- The user's manual check passed (2026-12-15): the sign-in lock, the 2FA reset and the assignee, including that an assignee counts as a member without a member row of their own.
