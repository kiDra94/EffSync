# Findings from the manuals (#179)

**Goal:** the seven findings from writing the manuals (#49, #50, `DOCS_PROGRESS.md`) are fixed, and the manuals describe the new behaviour.

**Way of working (the user, 2026-12-15):** finding by finding: a test that fails first (red), the fix, the test green, the test file reviewed (does it test the real thing, can it pass by accident; a mutation of the fix makes it red again), the checks, a local commit. Push and PR only after the user's manual check and their yes. Log in `FINDINGS_PROGRESS.md`.

## Decisions

- **D1 (finding 1, the user):** the auth routes get a configurable limit per IP address, `AUTH_THROTTLE_LIMIT`, **default 20 a minute**, so a class behind one NAT address can sign in. On top, **at most 5 failed sign-ins per account in 15 minutes**, so a higher IP limit doesn't open the door to password guessing.
- **D2 (finding 7, the user):** "Zugewiesen an" picks one person, optional, from the same people the member picker offers. The assignee sees the task (as today in the API).
- **D3 (finding 3, mine):** the Google reset callback marks its link (`#token=…&via=google`); the reset page says "Google hat bestätigt, dass du es bist" only then, after the mail link a neutral lead.
- **D4 (finding 4, from the issue):** an upload to a task notifies the staff among the task's creator, assignee and members (the people who grade it), not the uploader; an upload without a task notifies nobody.
- **D5 (finding 5, from the issue):** teachers delete their own uploads and the documents of tasks they created; graded submissions stay protected, as today.
- **D6 (finding 2, from the issue):** "2FA zurücksetzen" in the admin's account card, only when 2FA is on, with a confirmation; the rights of `DELETE /api/users/:id/two-factor`.
- **D7 (finding 6, from the issue):** role names through `role.*` in the locale files.

## Milestones

### F1 – Reset page lead (finding 3) ✓
- [x] test red → fix → green, test reviewed

### F2 – Role names in the admin list (finding 6) ✓
- [x] test red → fix → green, test reviewed

### F3 – Upload notifications (finding 4) ✓
- [x] test red → fix → green, test reviewed

### F4 – Teachers delete documents (finding 5) ✓
- [x] test red → fix → green, test reviewed

### F5 – Login limits (finding 1) ✓
- [x] `AUTH_THROTTLE_LIMIT`, default 20, in `.env.example`, `.env.prod.example`, README
- [x] 5 failed sign-ins per account in 15 minutes
- [x] tests red → fix → green, reviewed

### F6 – 2FA reset button (finding 2) ✓
- [x] test red → fix → green, test reviewed

### F7 – Assignee in the task form (finding 7) ✓
- [x] form field, card and details; tests red → fix → green, reviewed

### F8 – Manuals and checks ✓
- [x] user manual (de, en) and operations manual describe the new behaviour
- [x] backend: lint, type check, knip, dependency-cruiser, unit tests with coverage, e2e
- [x] frontend: lint, knip, Vitest, Cypress (in Chromium: Chrome and Edge aren't installed on this machine)
- [x] docs: `npm run build`, `check:pages -- --complete`
- [x] your manual check
