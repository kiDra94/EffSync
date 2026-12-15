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
