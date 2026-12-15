# Progress: findings from the manuals (#179)

Plan and decisions: `FINDINGS_GOALS.md`.

## 2026-12-15 – Plan

Branch `179-fix-manual-findings` from `development` (f17ddbc9, after #181). Decisions D1 (login limits: 20 per IP and minute, configurable; 5 failed sign-ins per account in 15 minutes) and D2 (assignee from the member picker) by the user; the way of working is finding by finding, red → fix → green → review → commit.

## F1 – Reset page lead (finding 3)

- The Google reset callback redirects to `/reset-password#token=…&via=google`; `takeTokensFromHash` returns `via` too and removes it with the fragment.
- The page says "Google hat bestätigt, dass du es bist." only with `via=google`; after the mail link "Wähle ein neues Passwort für dein Konto." (`auth.reset.leadGoogle`, `auth.reset.leadMail`, de and en).
- Tests, red first: controller redirect with `via=google` (Jest); `via` read and removed (Vitest); mail link without the Google text, Google link with it (Vitest). Mutations "always Google" and "never Google" each fail one test.
- Checks: frontend lint, i18n, knip; backend lint, type check.
