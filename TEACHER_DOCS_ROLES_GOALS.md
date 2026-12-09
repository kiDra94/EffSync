# Teachers, Documents and Roles Goals – EffSync

Issue #153, branch `153-teachers-week-grid-document-filter-roles` (from `development` at `ae30538`, which has the merged OAuth state #152). Analysis date: 2026-12-09.

This file plans three small backend gaps that the redesigned UI shows: G4, G5 and G6 in [FOLLOW_UP_PLAN.md](FOLLOW_UP_PLAN.md). The earlier plans and their logs stay unchanged. Progress is logged in [TEACHER_DOCS_ROLES_PROGRESS.md](TEACHER_DOCS_ROLES_PROGRESS.md), created in milestone FG1.

Status: **plan approved 2026-12-09, including the proposals P1–P4; implementation runs milestone by milestone.**

## Summary

- **G4:** lesson slots point to a teacher, but no read sends the name, so the week grid and the dashboard show none.
- **G5:** the task panel's submissions load every document the user may see and filter by task in the browser.
- **G6:** `GET /users/:id` sends no role, so an admin sees no role in another person's profile.

After this work:
- **Teacher:** every lesson slot from `GET /lesson-slots/mine` and from the schedule reads has `teacher_name`. The week grid, the dashboard's "Heute" panel and the calendar's lessons show it beside the room.
- **Documents:** `GET /documents?task_id=<id>` answers only that task's documents, with the same access rules and the same fields as today. The task panel asks for them this way.
- **Roles:** `GET /users/:id` has `roles: string[]`, and the read-only profile shows them as chips.

Four milestones get there, and every commit keeps CI green:
1. **FG1:** the teacher's name (G4).
2. **FG2:** the task filter for documents (G5).
3. **FG3:** the roles in another person's profile (G6).
4. **FG4:** docs, thesis alignment, the final verification and your manual check.

No schema change, no migration, no new dependency.

## 1. Analysis

### 1.1 G4 Teachers in the week grid

| Read | Code | Used by |
|---|---|---|
| `GET /lesson-slots/mine` | `PrismaLessonSlotRepository.findForUser` maps `subject_name`, `room_name`, `class_name` | `utils/calendar.js` `myLessons` → `TodayLessons.vue` (dashboard), `CalendarView.vue` / `CalendarAgenda.vue` |
| `GET /schedules` | `PrismaScheduleRepository.findAll`, `include: { classes, lesson_slots: true }` | `SchedulesView.vue` → `ScheduleWeekGrid.vue` (the grid looks up subject and room in their stores) |
| `GET /schedules/:id` | `findDetailed`, `lesson_slots: true` | not used by the frontend today |

- `lesson_slots.teacher_id` points to `teachers.teacher_id`, which is the user's id (decision K2); the name is `teachers.users_teachers_teacher_idTousers { firstname, lastname }`.
- **The week grid reads the list, not the detail.** `SchedulesView` takes `current` from `GET /schedules`, so the name has to be in the list's slots too, not only in `findDetailed` as the issue says (proposal P1).
- The frontend has no teacher list, so the grid can't look the name up like subject and room.

### 1.2 G5 Task filter for documents

- `TaskSubmissions.vue` calls `documentStore.fetchDocuments()` (`GET /documents`) and filters with `submissionsOf(documents, taskId)` on `linked_task_ids`.
- `GET /documents` runs `DocumentQueriesService.findAll`: the scope (`student`, `all`, `related`) from `DocumentAccessService`, then `studentMaySee` for students, then `toDocumentView` (uploader, grader, `linked_task_ids`, `permissions`).
- **`findForTask` doesn't fit as the issue says.** It's the query behind `GET /documents/by-task/:taskId`: no access scope (that route allows only staff and the task's creator, 403 for others), and another answer without `permissions.can_grade` from `mayGrade` and without `is_gradeable`, which the panel uses. So the filter goes into `findAll`'s query instead (proposal P2).

### 1.3 G6 Role in another person's profile

- `GET /users/:id` (`manage_users`) → `UsersService.findOne` → `PrismaUserRepository.findSummary`: id, names, username, e-mail, avatar. No roles.
- `UserProfileView.vue` shows one role chip from `user.role`; for the own profile it comes from the auth store, for another person's it's empty.
- A user can have several roles (`user_roles`), so the answer is a list.

### 1.4 Thesis claims touched

- **T26** (timetables): the week grid gets the teacher.
- **T74 / UC-23, UC-13** (submissions and grading): the panel shows the same submissions as before.
- **T27** (school roles): the admin sees them in a profile.

### 1.5 Risks found

- **R1 A teacher sees their own name.** In `/lesson-slots/mine` a teacher's lessons all carry their own name. Proposal P1: the frontend leaves it out when the slot's `teacher_id` is the signed-in user.
- **R2 The panel must not show more or fewer documents.** Moving the filter to the server must keep the access rules exactly: a student only their own and shared ones, a teacher what `related` gives today. A characterization e2e test pins today's answer before the change.
- **R3 A deleted teacher.** A slot of a deleted teacher points to the ghost user (M14) and shows that name. Accepted; it's what the rest of the app shows for deleted people.

## 2. Definition of done

- [x] `GET /lesson-slots/mine`, `GET /schedules` and `GET /schedules/:id` have `teacher_name` on every slot ("Vorname Nachname", `null` without a teacher) (backend e2e, repository unit tests).
- [x] The week grid, the "Heute" panel and the calendar's lessons show the teacher beside the room; a teacher's own lessons don't show their own name (component tests).
- [x] `GET /documents?task_id=<id>` answers only that task's documents, for a student only their own and shared ones, for a teacher the same as today; an invalid `task_id` is a 400 (backend e2e).
- [x] `GET /documents` without `task_id` answers as before (backend e2e).
- [x] The task panel loads its submissions with `task_id` (component and store tests).
- [x] `GET /users/:id` has `roles`, still only with `manage_users` (backend e2e); the read-only profile shows them as chips (component test).
- [x] Swagger names the new fields and the `task_id` filter (proposal P3).
- [x] CI is green: backend lint, build, unit and e2e tests; the frontend jobs and Cypress, run locally with `act`.
- [x] `THESIS_ALIGNMENT.md`: T26, T74 and T27 name the new tests.
- [x] G4, G5 and G6 in `FOLLOW_UP_PLAN.md` are marked done.
- [x] Your manual check: the week grid and the dashboard with a teacher, a task's submissions as student and teacher, another person's profile as admin.

## 3. Constraints

1. **The thesis in `thesis/` is the source of truth and read-only.**
2. **Always ask, never assume.** A decision this file doesn't cover goes to you and into the Decisions log.
3. **Never push.** Commit locally only, until you say so.
4. **Commit like a human:** `#153: <type>: <description>`, optionally a few short bullet lines, no `Co-Authored-By` or `Claude-Session` trailers.
5. **English** for code, comments, docs, commits and this file. Backend messages stay German (L4).
6. **Scope:** the reads above, their DTOs and the components that show them. No schema change, no new dependency, no change to who may read what.
7. **Databases:** tests only on the disposable test database (port 5433). Never on the dev DB.

## 4. Milestones

### Standard checks

- **S1 Backend:** `npm run lint` (0 errors), `tsc`, `knip`, depcruise, `npm run build`, `npm test`, and `npm run test:e2e` against the test database.
- **S2 Frontend:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `test:coverage`, `build`.
- **S3 Cypress:** all specs against the backend on the seeded test database (`.env.test`, port 3001).
- **S5 CI:** all jobs of `.github/workflows/ci.yml`, run locally with `act`.
- **S6 Thesis:** T26, T27 and T74 are still Implemented, each pinned by a named test.

### Milestones

- [x] **FG1: The teacher's name in the lessons** (G4)
  - Why: the grid and the dashboard show no teacher.
  - Tests first:
    - repository unit tests: `findForUser` and the schedule reads map `teacher_name`, `null` without a teacher
    - e2e (`school-organization.e2e-spec.ts` or a new `lesson-teacher.e2e-spec.ts`): `/lesson-slots/mine` for a student, `GET /schedules` and `GET /schedules/:id` carry the name
    - `calendar.spec.js` (`myLessons` keeps `teacherId` and `teacher`), `ScheduleWeekGrid`, `TodayLessons`, `CalendarAgenda`: the name beside the room; not for the signed-in teacher's own lessons
  - Steps:
    1. `findForUser`: include the teacher's names and map them to `teacher_name`.
    2. `PrismaScheduleRepository`: the slots in `findAll`, `findDetailed`, `create` and `update` get the same mapping (one shared include and mapper).
    3. `ApiOperation` descriptions name `teacher_name`.
    4. Frontend: `myLessons` and `ScheduleWeekGrid` take the name; the three components show it beside the room.
  - Done when: S1, S2, S3, S6 pass.

- [x] **FG2: The task filter for documents** (G5)
  - Why: the panel loads every document to show a few.
  - Tests first:
    - characterization e2e (`documents-notes.e2e-spec.ts`): today's `GET /documents` for a student and a teacher, filtered by task in the test, is the expected answer of the new filter
    - e2e: `?task_id=<id>` for a student (own and shared only, not a classmate's), a teacher and an admin; `?task_id=abc` and `?task_id=0` are 400; without `task_id` unchanged
    - `TaskSubmissions.spec.js` and the store test: the call passes the task id
  - Steps:
    1. A query DTO `ListDocumentsQueryDto` with an optional positive integer `task_id` (`@ApiPropertyOptional`).
    2. `findAll(userId, role, taskId?)` → `DocumentRepository.findAll(scope, userId, taskId?)` adds `task_documents: { some: { task_id } }` to the existing `where`, next to the scope.
    3. Frontend: `fetchDocuments({ taskId })` sends `?task_id=`; `TaskSubmissions` uses it.
  - Done when: S1, S2, S3, S6 pass.

- [x] **FG3: The roles in another person's profile** (G6)
  - Why: the admin's read-only profile shows no role.
  - Tests first:
    - repository unit test: `findSummary` selects the role names
    - e2e (`admin-management.e2e-spec.ts` or `permissions.e2e-spec.ts`): `GET /users/:id` has `roles` for an admin, still 403 without `manage_users`
    - `UserProfileView.spec.js`: another person's roles as chips in the UI language; the own profile unchanged
  - Steps:
    1. `findSummary` selects `user_roles { roles { name } }`; `UsersService.findOne` maps it to `roles: string[]`; `UserSummary` follows.
    2. The `ApiOperation` description names `roles`.
    3. `UserProfileView.vue`: another person's profile shows one chip per role with the existing `role.<name>` labels.
  - Done when: S1, S2, S3, S6 pass.

- [x] **FG4: Docs, thesis and final verification**
  - Steps:
    1. `README.md` and `README.de.md`: checked; only changed where they describe these reads.
    2. `THESIS_ALIGNMENT.md`: T26, T27, T74.
    3. `FOLLOW_UP_PLAN.md`: G4, G5 and G6 marked done with the commit hashes.
    4. Full verification S1–S6 and `act`.
    5. Ask you for the manual check (section 2, last box).
  - Done when every box in section 2 is ticked and the evidence is in TEACHER_DOCS_ROLES_PROGRESS.md.

## 5. Workflow per milestone

Run with the `loop` skill, one milestone after the other:

1. **Tests first.** New tests fail before the change, or are characterization tests of behavior that must stay.
2. **Implement** the steps.
3. **Verify every "Done when" point**, including the standard checks. If one fails, fix it and verify again.
4. **Review:** the `code-review` skill on the milestone's diff. Fix the findings in the same milestone, or as a small `#153: fix: …` commit after it.
5. **Log it** in TEACHER_DOCS_ROLES_PROGRESS.md: date and milestone, Done (commit hashes), Verified (commands and numbers), Learned, Failed or open.
6. **Tick the checkbox** in this file.
7. **Commit like a human:** `#153: <type>: <description>`, no trailers. Never push.
8. **Next milestone.**

**Stop and ask** when a milestone hits a decision this file doesn't cover, a "Done when" can't be met, or a test contradicts the thesis.

## Proposals (approved 2026-12-09)

- **P1 The teacher's name everywhere a lesson is shown.**
  - `teacher_name` on the slots of `/lesson-slots/mine` and of all schedule reads (list, detail, and the create and update answers, which share the include). The list is needed because the week grid reads it (section 1.1).
  - Shown in the week grid, the "Heute" panel, and also in the calendar's lessons, which read the same `myLessons`.
  - A teacher's own lessons don't show their own name (R1).
- **P2 The filter in `GET /documents`, not through `findForTask`.** `?task_id=` narrows the existing `findAll` query. So the access rules and the answer's fields stay exactly as the panel knows them (section 1.2). `findForTask` and `/documents/by-task/:taskId` stay as they are. A task the user can't see, or that doesn't exist, gives an empty list, not a 404, so the filter doesn't tell whether a task exists.
- **P3 Swagger without response classes.** The API has no response DTOs (no `@ApiOkResponse` anywhere); the routes describe their answers in the `ApiOperation` description, as `/lesson-slots/mine` does. The new fields go there. The `task_id` filter is a query DTO, so Swagger lists it as a parameter.
- **P4 Roles as a list, the own profile unchanged.** `GET /users/:id` sends `roles: string[]` (a user can have several). The own profile keeps its role from the auth store.

## Decisions log

- **D0 Issue and branch** (2026-12-09): issue #153 on the new branch `153-teachers-week-grid-document-filter-roles`, created from `development` (`ae30538`) after pulling `development`. The merged branch `152-oauth-state-google-sign-in` was deleted locally; GitHub had already deleted the remote branch.

- **D1 A profile button in the admin's accounts** (2026-12-09, asked during your manual check): the read-only profile (K14) was reachable only by typing `/profile/<id>`. On "Verwaltung" → "Konten", the selected person's account card gets "Profil ansehen" next to "Konto bearbeiten" and "Konto löschen"; it opens `/profile/<id>` with the roles from FG3. Frontend only (S2, S3 apply).

## Open questions

None.
