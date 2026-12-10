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

## 2026-12-10 – TT2: Comments and remarks set apart (G15, P1)

**Done:**
- `TaskGradeRemarks.vue`:
  - the heading is a toggle button (`aria-expanded`, `aria-controls`) with a graduation cap, the title, the count and a chevron
  - collapsed at first; inside, the hint "Nur Lehrkräfte schreiben hier · keine Benachrichtigung" (D1), tied to the textarea with `aria-describedby`
  - the box is dashed and grey; its button is "secondary", so only the comment's "Senden" is the primary action
- `TaskComments.vue`: the hint "Alle an der Aufgabe sehen Kommentare und werden benachrichtigt." above the form, tied to the textarea.
- de and en texts (`comments.hint`, `remarks.hint`).
- **Review (`code-review`, medium), fixed in this milestone:** a failed load showed "0" behind the closed toggle and hid the error. Now a load error opens the section and the count is left out.

**Tests:**
- `TaskGradeRemarks.spec.js`: collapsed with the count, opens on a click; the hint and its `aria-describedby`; a load error opens the section without a count. The older tests open the section first.
- `TaskComments.spec.js`: the hint and its `aria-describedby`.

**Verified:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build` green; `test:coverage` 167 files, 1159 tests green before the review fix; the task component tests (183) green after it.
