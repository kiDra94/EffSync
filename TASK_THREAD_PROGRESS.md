# Task Thread Progress – EffSync

Log of issue #164; the plan is [TASK_THREAD_GOALS.md](TASK_THREAD_GOALS.md).

## 2026-12-10 – TT1: The member list (G16)

**Done:**
- `TaskForm.vue` loads the people for a new task with `userStore.fetchForSelection()` (`GET /users/for-chat`, `view_dashboard`) instead of `fetchAll()` (`GET /users`, `manage_users`). Teachers and students now see the people.
- The labels name the username, as the selection list has no e-mail: a new `utils/people.js` `personLabel()` gives "Peter Schmidt (@pschmidt)". Used by the form's select, the chips' tooltip (`TaskMemberChips.vue`) and the members list's select.
- `TaskMembersList.vue` drops the fallback to `GET /users`, which fails for the same users anyway.
- Found on the way: the members list of an existing task already used the selection list, but labelled each person with `({{ user.email }})`, which that list doesn't carry. So it showed "John Doe ()". Fixed by the same label.
- **Review (`code-review`, medium):** no findings.

**Tests:**
- `TaskForm.spec.js`: the form loads the selection list, not `GET /users`, and labels by username.
- `TaskMembersList.spec.js`: the username label; no fallback to `GET /users`.
- `TaskMemberChips.spec.js`: the tooltip names the username.
- New `utils/people.spec.js` (2 tests).

**Verified:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build` green; `test:coverage` 167 files, 1156 tests green.

**Learned:** `GET /users/for-chat` was there all along; G16 needed no backend change.
