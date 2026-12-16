# Comment Mails Goals – EffSync

Issue #161, branch `161-comment-mails-and-the-e-mail-digest` (from `development` at `881ba53`, which has the merged #160). Analysis date: 2026-12-10.

This file plans G2 in [FOLLOW_UP_PLAN.md](FOLLOW_UP_PLAN.md) (F13 in [THESIS_ALIGNMENT.md](THESIS_ALIGNMENT.md)): mails for new comments, and a daily or weekly digest of the unread notifications. The earlier plans and their logs stay unchanged. Progress is logged in [COMMENT_MAILS_PROGRESS.md](COMMENT_MAILS_PROGRESS.md), created in milestone CM1.

Status: **plan approved 2026-12-10, including the proposals P1–P7 (P7: Mailpit); CM1–CM3 done; your manual check passed 2026-12-10.**

## Summary

- A new comment notifies the task's creator, assignee and members in the app, and mails those who want comment mails.
- Never the author, and at most one mail per person per comment: a mention mail wins over the comment mail.
- A job at 07:00 mails each user with the digest on a summary of their unread notifications since the last digest: every day, or on Mondays for weekly.
- With the digest on, comments come in the digest instead of single mails; deadline and mention mails stay single.
- The E-Mail tab offers comment mails and the digest with its frequency again.

## 1. Analysis

### 1.1 What exists

- **Schema:** `email_preferences` has `email_on_deadline`, `email_on_mention`, `email_on_comment` (default true), `email_digest` (default false) and `digest_frequency` (a `VARCHAR`, default `daily`, comment "daily, weekly, monthly"). A user without a row gets the defaults on the first read (`EmailPreferencesService.get` upserts).
- **Backend, notifications context:**
  - `EmailService` sends and logs each mail in `email_logs` (`sendAndLog`); it implements the `MentionMailer` port.
  - `DeadlineMailService` implements `DeadlineMailer` and checks `email_on_deadline` first.
  - The templates live in `mail-templates`; the transport is SMTP in production, Ethereal in development, and the JSON outbox `MAIL_OUTBOX_DIR` in tests (`.env.test`).
  - `Notifier.notify` writes a notification and sends it to the user's sockets.
  - `EmailPreferencesDto` accepts `daily`, `weekly` and `monthly`.
- **Backend, task-management context:**
  - `CommentsService.create` saves the comment, then mails every mentioned user (not the author, not the ghost user) who wants mention mails. A comment creates no in-app notification.
  - `involvedUsersOf` gives a task's creator, assignee and members without the ghost user; `TaskNotificationsService` uses it for the task notifications.
  - `TaskDeadlineJobs` runs the deadline jobs with `@Cron` (08:00 daily, hourly) in the server's time zone; `ScheduleModule.forRoot()` is in `AppModule`.
- **Frontend:**
  - `EmailPreferences.vue` shows two toggles (deadline, mention), each saved when switched (decision K16).
  - `utils/notifications.js` puts every type starting with `task` into the "Aufgaben" group, so a `task_comment` notification gets its icon and target without a change.
- **Tests:** `comments.service.spec.ts`, `test/notifications.e2e-spec.ts` (reads the outbox), `EmailPreferences.spec.js`, `cypress/e2e/email-preferences.cy.js`.

### 1.2 Thesis claims touched

- **T46** (e-mail on critical events, FA-44): unchanged, only extended.
- **T09** (mention mail): unchanged; the dedup only keeps a second mail away.
- **F13** (future work, added by K16): becomes done.

### 1.3 Risks found

- **R1 A flood after the deploy:** `email_on_comment` defaults to true, but nobody has seen the option since K16. Every involved user would suddenly get a mail per comment. Proposal P1.
- **R2 The digest has nothing to show for comments:** it reads notifications, and comments create none. Proposal P2.
- **R3 Time zone:** the cron runs in the server's time zone; in a UTC container 07:00 is 08:00 in Vienna. Proposal P5.
- **R4 Repeats and gaps:** a crash between the mail and saving `last_digest_at` would send the same digest twice; a skipped run must not lose notifications. Proposal P4.
- **R5 Many chat messages:** the unread chat notifications can be hundreds, which would bury everything else. Proposal P4.

## 2. Definition of done

- [x] A new comment creates a `task_comment` notification for the task's creator, assignee and members, not for the author or the ghost user. (unit, e2e)
- [x] It mails those of them with `email_on_comment` on and the digest off; a user who gets the mention mail for the same comment gets no comment mail. (unit, e2e)
- [x] A failed notification or mail never fails the comment. (unit)
- [x] The migration adds `last_digest_at`, turns comment mails off for everyone (P1) and moves `monthly` to `weekly` (P3); the DTO accepts `daily` and `weekly` only. (e2e)
- [x] The digest job mails each opted-in user their unread notifications since the last digest, daily or on Mondays for weekly; nothing when there is nothing new; `last_digest_at` moves on every checked user. (unit, e2e)
- [x] The E-Mail tab shows the comment mail, the digest and, while it is on, its frequency; each is saved when switched. (component)
- [x] Cypress: `email-preferences.cy.js` switches the new options and finds them saved after a reload.
- [x] de and en texts; Swagger describes the new value range.
- [x] CI is green: backend lint, build, unit and e2e tests; the frontend jobs and Cypress in Chrome and Edge, run locally with `act`.
- [x] `THESIS_ALIGNMENT.md` (F13 done, T46), `FOLLOW_UP_PLAN.md` (G2 done), the READMEs where they describe the mails. `FRONTEND_GOALS.md` stays as it was (K16 is history).
- [x] Your manual check with a mail catcher (P7): a comment mail, a mention without a second mail, and a digest.

## 3. Constraints

- Tests use the test DB only (`effsync_test`, port 5433, backend `.env.test` on 3001). `migrate reset` and e2e only with `PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION="Yes, reset effsync_test"`.
- The migration runs on the dev DB only when you start the app; I don't apply it there.
- `thesis/` is read-only.
- English in code, docs and git; German mail and UI texts (decision L3), with English UI translations.

## 4. Milestones

### Standard checks

- **S1 Backend:** `lint:check`, `tsc`, `knip`, depcruise, `build`, unit tests, `test:e2e`.
- **S2 Frontend:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build`, `test:coverage`.
- **S3 Cypress:** the preview build against the backend on the test DB, in Chromium.
- **S4 `act`:** all jobs, `frontend-e2e` in both browsers.

### Milestones

- [x] **CM1: Comment notifications and mails** (proposals P1, P2, P6)
  - Migration `…_comment_mails_and_digest`: `email_on_comment` default false and false on every row (P1); `last_digest_at TIMESTAMP(6) NULL`; `monthly` → `weekly` (P3). One migration for the whole issue, so the dev DB changes once.
  - `CommentsService.create`: after the mention mails, the `task_comment` notification to the involved users (`involvedUsersOf`), then the comment mails to them minus the author and minus those who got a mention mail.
  - A `CommentMailer` port in notifications, implemented by `CommentMailService` (like `DeadlineMailService`): checks `email_on_comment` and the digest, then `EmailService.sendCommentEmail` with a new template in the style of the mention mail, logged as `comment`.
  - **Done when:** points 1–3 of section 2 pass; S1 green.
- [x] **CM2: The digest** (proposals P3–P5)
  - `EmailPreferencesDto`: `daily` and `weekly` only.
  - Repository: the users due for a digest with their window, their unread notifications in it, and moving `last_digest_at`.
  - `DigestService.sendDue(now)` in notifications, and `DigestJobs` with `@Cron("0 7 * * *", { timeZone: "Europe/Vienna" })`.
  - `EmailService.sendDigestEmail` with a template grouped like the bell (tasks, deadlines, documents, chat, other), logged as `digest`.
  - **Done when:** points 4 and 5 of section 2 pass; S1 green.
- [x] **CM3: The E-Mail tab, Cypress, docs and final verification**
  - `EmailPreferences.vue`: the comment toggle (with a hint that comments go into the digest while it is on), the digest toggle, and a daily/weekly choice shown while the digest is on; de and en texts.
  - `email-preferences.cy.js` and `EmailPreferences.spec.js` extended.
  - Mailpit for development (P7): the SMTP option in `createMailTransport` with a unit test, the compose service, `.env.example`.
  - Docs: `THESIS_ALIGNMENT.md` F13 and T46, `FOLLOW_UP_PLAN.md` G2, the READMEs (Mailpit included).
  - **Done when:** every box in section 2 is ticked except your manual check; S1–S4 green.

## 5. Workflow per milestone

Run with the `loop` skill, one milestone after the other:

1. **Tests first.** New tests fail before the change, or are characterization tests of behavior that must stay.
2. **Implement** the steps.
3. **Verify every "Done when" point**, including the standard checks. If one fails, fix it and verify again.
4. **Review:** the `code-review` skill on the milestone's diff. Fix the findings in the same milestone, or as a small `#161: fix: …` commit after it.
5. **Log it** in COMMENT_MAILS_PROGRESS.md: date and milestone, Done (commit hashes), Verified (commands and numbers), Learned, Failed or open.
6. **Tick the checkbox** in this file.
7. **Commit like a human:** `#161: <type>: <description>`, no trailers. Never push.
8. **Next milestone.**

**Stop and ask** when a milestone hits a decision this file doesn't cover, a "Done when" can't be met, or a test contradicts the thesis.

## Proposals (approved 2026-12-10)

- **P1 Comment mails start off.**
  - The column defaults to true, but the option has been hidden since K16, so nobody chose it. Turning it on for everyone at the deploy would mail every involved user on every comment (R1).
  - The migration sets the default to false and every existing row to false. Whoever wants them switches them on in the E-Mail tab.
  - Mention and deadline mails keep their defaults (on), as they are today.
- **P2 A comment creates an in-app notification.**
  - Type `task_comment`, text `💬 <name> hat "<title>" kommentiert`, to the task's creator, assignee and members, not to the author (same rule as the task notifications).
  - It is what the digest reads (R2), and it shows in the bell like the other task notifications; the frontend needs no change for it.
  - Mentioned users who aren't involved in the task get only their mention mail, as today.
- **P3 Drop "monthly"** (the issue's open decision).
  - The UI offers daily and weekly; the DTO refuses `monthly` with 400.
  - The migration moves stored `monthly` values to `weekly`, so no runtime mapping is needed. The column stays a string.
- **P4 How the digest picks and sends.**
  - Daily users every day, weekly users on Mondays, both at 07:00.
  - The window starts at `last_digest_at`, or, without one, one day or one week back. It ends at the run's time.
  - It lists the unread notifications created in the window. A notification read in the app before 07:00 is left out.
  - Grouped like the bell; at most 10 lines per group with "und N weitere", and the chat group only as a count per room name ("3 neue Nachrichten in …") (R5).
  - Nothing is sent when the window is empty.
  - `last_digest_at` moves to the run's time for every user the job checked, sent or not; on a failed send it stays, so the next run includes those notifications again (R4). A crash between a sent mail and the update can repeat one digest; that is accepted.
- **P5 Vienna time.** The digest runs at 07:00 `Europe/Vienna`, whatever the server's time zone (R3). The deadline jobs keep their schedule; changing them is not part of this issue.
- **P6 Comment mails and the digest.**
  - With the digest on, comments come only in the digest, even with `email_on_comment` on (as the issue says).
  - One mail per person per comment: whoever gets the mention mail for it gets no comment mail. Someone mentioned with mention mails off can still get the comment mail.
  - Mail subject `💬 Neuer Kommentar: <title>`, with the commenter, the task and the first 200 characters, like the mention mail.
- **P7 The manual check in Mailpit.**
  - Development sends through Ethereal with placeholder credentials, so no dev mail can be seen today.
  - Outside production, `createMailTransport` uses plain SMTP to `SMTP_HOST`/`SMTP_PORT` when `SMTP_HOST` is set; without it everything stays as it is. Production and the tests (outbox) don't change.
  - A `mailpit` service in the dev docker-compose (SMTP 1025, web UI 8025), the lines in `.env.example` and the READMEs.
  - The digest can be started without waiting for 07:00 (a small script that calls `DigestService.sendDue`).

## Decisions log

- 2026-12-10 (CM3, decided alone, please check):
  - P1 extended (review): the migration also switches old digest opt-ins off. The digest was hidden as long as the comment mails (K16), so an old `email_digest = true` would have started weekly digests after the deploy and held back comment mails. Whoever wants the digest switches it on again in the E-Mail tab.
  - P7: the development option is `DEV_SMTP_HOST`/`DEV_SMTP_PORT`, not `SMTP_HOST`: the dev `.env` already holds the production `SMTP_*` values, which would have sent real mails from development.
  - Mailpit listens on 127.0.0.1 only, as the mails hold password-reset links.
- 2026-12-10 (CM2, decided alone):
  - The digest's chat group shows each room as its number of messages and the newest one ("3 neue Nachrichten, zuletzt: 💬 Anna: …"), not by room name: notifications carry no room name, and the names belong to the communication context.
  - The digest's button opens the dashboard, as there is no notifications page.
  - The windows use the database's clock (`LOCALTIMESTAMP`), like `created_at`; `today` only decides who is due.
  - Review: switching the digest on clears `last_digest_at`, so the first digest covers one day or one week.
- 2026-12-10 (CM1 review, decided alone): the comment notifications and mails run after the comment's answer, the comment mails in parallel; a failed mention mail doesn't block the comment mail; `monthly` is refused already in CM1.
- 2026-12-10: plan approved with P1–P7. P3: "monthly" is dropped (the issue's open decision). P7: the manual check runs in Mailpit, with an SMTP option for development (a small change outside the issue's core).

## Open questions

None.
