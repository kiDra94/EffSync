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
