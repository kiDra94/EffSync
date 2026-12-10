# Comment Mails Progress – EffSync

Log of issue #161; the plan is [COMMENT_MAILS_GOALS.md](COMMENT_MAILS_GOALS.md).

## 2026-12-10 – CM1: Comment notifications and mails

**Done:**
- **Migration `20261210130000_comment_mails_and_digest`** (one for the whole issue):
  - `email_on_comment` defaults to false, and every existing row is set to false (P1)
  - adds `email_preferences.last_digest_at TIMESTAMP(6) NULL` (for CM2)
  - moves `digest_frequency = 'monthly'` to `weekly` (P3)
  - both seeds start comment mails off
- **notifications:**
  - new port `CommentMailer`, implemented by `CommentMailService`: no address, comment mails off (or no preferences, so the new default) or the digest on mean no mail (P1, P6)
  - `EmailService.sendCommentEmail` with `generateCommentEmailHtml` in the style of the mention mail; subject `💬 Neuer Kommentar: <title>`, logged as `comment`
  - exported from the context's entry point and the module
- **task-management:**
  - `CommentRepository.findTaskTitle` became `findTask` (title, creator, assignee in one read); new `findMailRecipients(userIds)`
  - `CommentsService.create`: after the mention mails, a `task_comment` notification (`💬 <name> hat "<title>" kommentiert`) to the creator, assignee and members except the author and the ghost user (`involvedUsersOf`, P2), then the comment mail to them minus whoever got the mention mail (P6). Each notification and mail fails on its own; the comment always stays.
  - `notifyMentionedUsers` returns who got a mention mail; errors go to the Nest logger instead of `console.error`.
- **Review (`code-review`, medium), fixed in this milestone:**
  - The notifications and mails now run after the answer (`void this.notifyAbout(…)`, which never throws), and the comment mails go out in parallel, so a slow mail server or a class-sized task doesn't hold up the comment.
  - A failed mention mail no longer counts as sent: that person can get the comment mail instead. `MentionMailer.sendMentionEmail` now promises a boolean.
  - `EmailPreferencesDto` refuses `monthly` with 400 (P3, planned for CM2, done here with the migration).
  - Dismissed: "comments of invisible tasks can be read and written". `TaskVisibilityGuard` covers the whole task controller, and `task-visibility.e2e-spec.ts` already tests 404 on both comment routes.

**Tests:**
- New `comments.service.mails.spec.ts` (8 tests): the recipients, never the author or the ghost user, the 200-character excerpt, the mention dedup, a mentioned user with mention mails off still gets the comment mail, failures don't stop the others or the comment, nobody to tell.
- Also in it after the review: a failed mention mail leaves room for the comment mail; the answer comes before the mails.
- New `comment-mail.service.spec.ts` (5 tests): the preference rules and the mail itself (subject, escaping, log type).
- `comments.service.spec.ts`: the new ports as mocks; waits for the mails after the answer.
- `test/notifications.e2e-spec.ts`: `monthly` gives 400, `weekly` 200.
- New `test/comment-mails.e2e-spec.ts` (3 tests): the notifications and mails of a comment against the real API and the outbox, the mention dedup, the digest taking over.
- New `test/comment-mails-migration.e2e-spec.ts` (2 tests): the migration's updates, and a new row starting with comment mails off.

**Verified (S1):**
- `lint:check`, `tsc --noEmit`, `knip`, `depcruise`, `depcruise:contexts`, `build`: clean.
- Unit: 113 suites, 808 tests passed.
- e2e: 46 suites, 255 tests passed (three full runs, the last after the review fixes).

**Learned:**
- Since the mails go out after the answer, the e2e test waits for the assignee's comment mail (always sent, after the mention mails and the notifications), then briefly for the others sent alongside it.
- A `;` in a migration's SQL comment breaks a naive statement split; the migration test strips comments first.

**Failed or open:**
- One full e2e run failed once in `chat-links.e2e-spec.ts` ("opens the class chat …"): it depends on the class's members, which other e2e files change. Two full runs after it passed; not related to this milestone.

## 2026-12-10 – CM2: The digest

CM1 was committed as `49e6659`.

**Done:**
- **Domain `notifications/domain/digest.ts`:**
  - `digestFrequency`: `daily` stays, anything else counts as weekly (P3)
  - `isDigestDue`: daily every day, weekly on Mondays, by the weekday in Vienna (P5)
  - `digestWindowStart`: the last digest, or one day or one week back without one (P4)
  - `digestGroup` and `buildDigest`: the bell's groups in the mail's order (deadlines, tasks, documents, chat, other), newest line first, at most 10 lines per group plus a count of the rest. A chat room becomes one line with its number of messages and the newest one (R5).
- **Port `DigestRepository`** with `PrismaDigestRepository`:
  - `now()` reads the database's `LOCALTIMESTAMP`, so the windows use the same clock as `created_at`
  - `findSubscribers`, `findUnreadBetween` (unread, `from <= created_at < to`), `markDigested`
- **`DigestService.sendDue(today)`:** for each subscriber due today, the unread notifications in the window. One mail when there are any; `last_digest_at` moves to the run's time for everyone checked, but not after a failed send. One user's failure doesn't stop the others.
- **`DigestJobs`:** `@Cron("0 7 * * *", { timeZone: "Europe/Vienna" })`.
- **`EmailService.sendDigestEmail`** with `generateDigestEmailHtml`. Subject `📬 Deine tägliche/wöchentliche Zusammenfassung: N neu`, logged as `digest`; the button goes to the dashboard, as there is no notifications page.
- **`EmailPreferencesDto`:** Swagger describes the comment mail, the digest and the frequency (`daily`, `weekly`).
- **Review (`code-review`, medium):**
  - Fixed: switching the digest off and on again kept the old `last_digest_at`, so the first digest covered the whole time it was off under "seit gestern". `EmailPreferencesService.update` now clears `last_digest_at` when the digest is switched on, so the first one covers one day or one week.
  - Dismissed again: "comments on invisible tasks". `TaskVisibilityGuard` answers 404 first (`task-visibility.e2e-spec.ts`).

**Tests:**
- New `digest.spec.ts` (11 tests): frequency, due days (Vienna weekday), windows, groups, chat rooms, the 10-line cap.
- New `digest.service.spec.ts` (8 tests): daily and weekly windows, the last digest, monthly as weekly, nothing new (no mail, window moves), a failed send (window stays), one user failing, no address.
- New `email.service.digest.spec.ts` (2 tests), `digest.jobs.spec.ts` (2 tests) and `email-preferences.service.spec.ts` (3 tests, the fresh start).
- New `test/digest.e2e-spec.ts` (4 tests): against the database and the outbox, a daily digest leaves out read and older notifications and comes once; weekly only on Mondays; the digest off sends nothing; switching it on through the API clears `last_digest_at`.

**Verified (S1):**
- `lint:check`, `tsc --noEmit`, `knip`, `depcruise`, `depcruise:contexts`, `build`: clean.
- Unit: 834 tests passed.
- e2e: 47 suites, 259 tests passed (after the review fix).

**Learned:**
- Nest's cron metadata sits on the method itself; reading it through the property descriptor keeps `unbound-method` quiet.

**Failed or open:**
- None.

## 2026-12-10 – CM3: The E-Mail tab, Mailpit, docs and final verification

CM2 was committed as `d3d760c`.

**Done:**
- **`EmailPreferences.vue`:**
  - the comment mail as a third toggle; its hint says "Kommen in der Zusammenfassung, solange sie eingeschaltet ist." while the digest is on (P6)
  - the digest as its own toggle below a line, with "Wie oft" (`UiSegmented`: Täglich, Wöchentlich (montags)) while it is on
  - every change is saved at once, only that field, and goes back on an error, as before; a stored `monthly` shows as weekly (P3)
  - de and en texts (8 new keys each)
- **Mailpit (P7):**
  - `createMailTransport`: in development, plain SMTP to `DEV_SMTP_HOST` (port `DEV_SMTP_PORT`, default 1025) when it is set, else Ethereal as before
  - `docker-compose.mailpit.yml` (SMTP 1025, web UI 8025), the lines in `.env.example`
  - `npm run digest:now` (`scripts/send-digest.ts`): one digest run now; `-- --monday` includes the weekly digests
- **Docs:** `THESIS_ALIGNMENT.md` (F13 done, T46), `FOLLOW_UP_PLAN.md` (G2 done, the order), both READMEs (the feature row, Mailpit and `digest:now` in the backend setup).

**Tests:**
- `EmailPreferences.spec.js` (8 tests, 4 new): the four toggles without the frequency while the digest is off; the frequency while it is on, and saving a change of it; the comment hint while the digest is on; switching the digest on; monthly shown as weekly.
- `email-preferences.cy.js` (2 tests, 1 new): switches the comment mail, the digest and weekly, and finds them after a reload; the stub keeps what was saved.
- `mail-transport.spec.ts` (2 new): `DEV_SMTP_HOST` in development without a login, even with production `SMTP_HOST` set; Ethereal without it; port 1025 by default.
- `comment-mails-migration.e2e-spec.ts`: an old digest opt-in is switched off.
- e2e: the comment-mail test switches Anna's digest off again, and the migration test no longer expects `last_digest_at` (which the migration doesn't touch). Both depended on the order of the e2e files.

**Verified:**
- **S1:** backend `lint:check`, `tsc`, `knip`, `depcruise`, `depcruise:contexts`, `build` clean; unit 836; e2e 259 of 259, two full runs.
- **S2:** frontend `lint`, `knip`, `check:size`, `check:colors`, `check:i18n` (1042 keys), `build` clean; `test:coverage` 166 files, 1151 tests.
- **S3:** Cypress on the preview build against the backend on the test DB, Chromium: 104 of 104.
- **S4:** `act`, every job, after the review fixes: backend-tests 836, backend-e2e 259 (with the changed migration), frontend-tests passed, frontend-e2e 104 of 104 in Chrome and in Edge, restore-drill passed.
- `npm run digest:now -- --monday` against the test DB: 3 digests sent.

**Review (`code-review`, medium):**
- Fixed: old digest opt-ins from before K16 would have started mailing after the deploy and held back comment mails. The migration switches them off too (P1 extended; decisions log).
- Fixed: Mailpit's ports are bound to 127.0.0.1, so nobody else on the network reads the caught mails.
- Dismissed for the third time: "comments on invisible tasks" (`TaskVisibilityGuard`, 404).

**Learned:**
- The dev `.env` already holds production `SMTP_*` values, so the development option uses its own `DEV_SMTP_*` names. Reusing `SMTP_HOST`, as P7 first said, would have sent real mails from development.
- Locally, the backend for Cypress needs `FRONTEND_URL` and `APP_URL` set to `http://127.0.0.1:5173`, as in CI; with `.env.test` alone every spec against the backend fails at sign-in.
- `prisma migrate reset` doesn't seed here; `prisma db seed` runs separately.

## Manual check in Mailpit (2026-12-10)

- Set up: `DEV_SMTP_HOST`/`DEV_SMTP_PORT` in the dev `.env`, Mailpit from `docker-compose.mailpit.yml`, the migration applied to the dev DB with `prisma migrate deploy` (the backend doesn't migrate on start).
- Comment mails: confirmed by you. Anna (creator) got the comment mail for Peter's comment in Mailpit.
- Found on the way, not part of #161, noted in `FOLLOW_UP_PLAN.md`:
  - G15: the grade-remarks box looks like the comment box; the first test texts went there and sent nothing. Rework the panel's UI/UX, and an `@` autocomplete.
  - G16: teachers get an empty member list in the task form (`GET /users` needs `manage_users`).

- The digest: confirmed by you with `npm run digest:now`. The last box in section 2 is ticked.
