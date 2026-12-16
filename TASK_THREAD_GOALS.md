# Task Thread Goals – EffSync

Issue #164, branch `164-member-list-for-teachers-comments-and-grade-remarks-and-an-autocomplete` (from `development` at `eb32170`). Analysis date: 2026-12-10.

This file plans G16 and G15 in [FOLLOW_UP_PLAN.md](FOLLOW_UP_PLAN.md), both found in the manual Mailpit check of #161:
- teachers and students get an empty member list in the task form;
- the grade remarks look like the comment box;
- mentions have to be typed by hand.

Progress is logged in [TASK_THREAD_PROGRESS.md](TASK_THREAD_PROGRESS.md), created in milestone TT1.

Status: **decisions taken by you 2026-12-10 in #164 (P1, P2); you said to start. TT1–TT3 done; D1–D3 are mine, for your check; your manual check passed 2026-12-11.**

## Summary

- The task form loads the people from `GET /users/for-chat`, like the members list of an existing task, so teachers and students can add members.
- The grade remarks get their own look and hint and start collapsed; the comment box says who is notified.
- Typing `@` in a comment offers the people on the task; picking one inserts `@username`.
- Frontend only; the backend stays as it is.

## 1. Analysis

### 1.1 What exists

- **Form:**
  - `TaskForm.vue` loads the "Mitglieder" select with `userStore.fetchAll()` (`GET /users`, needs `manage_users`). Teachers and students don't have it, so the select is empty.
  - The select labels each person with their e-mail, and `TaskMemberChips.vue` shows the e-mail in its tooltip.
- **Members list:** `TaskMembersList.vue` (an existing task) uses `userStore.fetchForSelection()` (`GET /users/for-chat`: `view_dashboard`; id, names, username and avatar, without the ghost user). It falls back to `GET /users` on an error.
- **Thread:**
  - `TaskDetailPanel.vue` and the calendar's `TaskForm.vue` show `TaskGradeRemarks` above `TaskComments`.
  - Both use the same styles (`task-thread.css`) and the same layout: a list, a textarea and a button.
  - The remarks sit on a light grey background, the only visible difference.
- **Who sees the remarks:**
  - `GET /tasks/:id/grade-remarks` needs `view_grades`, which students have too, and the task membership. So students on the task read them.
  - `POST` is for staff with `edit_grades`, and the form shows for teachers only.
- **Mentions:** the backend mails `/@(\w+)/` matches. `TaskComments` marks them blue (`.mention`). Usernames with other characters (Google accounts use their e-mail) can't be mentioned.
- **People on a task:** `GET /tasks/:id/members` gives the creator, the assignee and the members with their username, for anyone with READ on the task.
- **Tests:**
  - Component tests: `TaskComments.spec.js`, `TaskGradeRemarks.spec.js`, `TaskForm*.spec.js`, `TaskMembersList.spec.js`.
  - Cypress: the task specs.

### 1.2 Thesis claims touched

- **T09** (mention mail) and **T74** (grade remarks): unchanged in behavior. Only the UI around them changes.

## 2. Definition of done

- [x] A teacher without `manage_users` sees the people in the form's member select and can add one; labels show `@username`, not the e-mail. (component, Cypress)
- [x] The grade remarks have their own heading, icon and hint, start collapsed with their count, and open on a click; the comment form says that the people on the task are notified. (component)
- [x] Typing `@` in a comment opens a list of the people on the task, filtered as you type; a click, Enter or Tab inserts `@username `; arrows move; Escape closes. Nobody outside the task, not the writer. (component)
- [x] The list is announced: `aria-autocomplete`, `aria-controls`, `aria-activedescendant`, options with `role="option"`; axe stays clean on the task panel.
- [x] Cypress: a comment with a picked mention is sent and shows the mention blue.
- [x] de and en texts; `check:i18n` green.
- [x] CI green: the frontend jobs and Cypress in Chrome and Edge, run locally with `act`.
- [x] `FOLLOW_UP_PLAN.md` (G15, G16 done).
- [x] Your manual check.

## 3. Constraints

- Frontend only. A backend change needs your approval.
- Cypress runs against the backend on the test DB (`effsync_test`, port 5433, `.env.test`), never the dev DB.
- `thesis/` is read-only.
- English in code, docs and git; German UI texts with English translations.

## 4. Milestones

### Standard checks

- **S2 Frontend:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build`, `test:coverage`.
- **S3 Cypress:** the preview build against the backend on the test DB, in Chromium.
- **S4 `act`:** the frontend jobs, `frontend-e2e` in both browsers.

### Milestones

- [x] **TT1: The member list (G16)**
  - `TaskForm.vue` loads `fetchForSelection()`; the option and chip labels use `@username`.
  - `TaskMembersList.vue` drops the `GET /users` fallback, which fails for the same users anyway.
  - **Done when:** point 1 of section 2 passes (component part); S2 green.
- [x] **TT2: Comments and remarks set apart (G15, P1)**
  - `TaskGradeRemarks.vue`: a toggle heading with an icon and the count, collapsed at first, the hint inside (D1).
  - `TaskComments.vue`: a hint above the form.
  - **Done when:** point 2 passes; S2 green.
- [x] **TT3: The `@` autocomplete, Cypress, docs and final verification (G15, P2)**
  - A small `MentionList.vue` and a `useMentions` composable: find the `@word` at the caret, filter, insert.
  - `TaskComments.vue` loads the people on the task with the first `@` (D3).
  - Cypress: the member select for a teacher, and a comment with a picked mention.
  - Docs: `FOLLOW_UP_PLAN.md` G15 and G16.
  - **Done when:** every box in section 2 is ticked except your manual check; S2–S4 green.

## 5. Workflow per milestone

1. **Tests first.**
2. **Implement.**
3. **Verify every "Done when" point.** If one fails, fix it and verify again.
4. **Review:** the `code-review` skill on the milestone's diff. Fix the findings.
5. **Log it** in TASK_THREAD_PROGRESS.md.
6. **Tick the checkbox.**
7. **Commit like a human:** `#164: <type>: <description>`, no trailers. Never push.

**Stop and ask** when a milestone hits a decision this file doesn't cover, or needs a backend change.

## Proposals (decided by you 2026-12-10 in #164)

- **P1 Setting the two boxes apart:**
  - The grade remarks get their own look with a hint and start collapsed.
  - The comment box keeps its place and says that the people on the task are notified.
- **P2 The autocomplete:**
  - It offers only the people on the task (creator, assignee, members).
  - A picked mention looks like a typed one: `@username` in blue, the rest normal, no chips.

## Decisions log

- 2026-12-10: P1 and P2 decided by you in #164.
- **D1 (mine, please check) The hint text.** The proposal said "Nur für Lehrkräfte sichtbar". That would be wrong: students on the task read the remarks too (`view_grades`). The hint says instead:
  - de: "Nur Lehrkräfte schreiben hier · keine Benachrichtigung"
  - en: "Only teachers write here · no notification"
  The icon is a graduation cap, not a lock, for the same reason.
- **D2 (mine) Not the writer.** The list leaves out the signed-in user; a self-mention mails nobody anyway.
- **D3 (mine) Where the people come from.**
  - `GET /tasks/:id/members`, loaded when the first `@` is typed, so a panel without mentions costs no extra request.
  - Without READ on the members, the list stays empty and typing a mention by hand still works.
  - Usernames that `/@(\w+)/` can't match (e-mail usernames) are left out, as the backend couldn't mail them.
