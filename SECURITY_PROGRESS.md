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
