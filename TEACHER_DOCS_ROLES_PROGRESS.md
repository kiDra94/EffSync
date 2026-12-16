# Teachers, Documents and Roles Progress – EffSync

Log for issue #153 (plan: [TEACHER_DOCS_ROLES_GOALS.md](TEACHER_DOCS_ROLES_GOALS.md)). One entry per milestone.

## 2026-12-09 – FG1: The teacher's name in the lessons (G4)

**Done** (`#153: feat: the teacher's name in the lessons`):
- **Backend:**
  - New `slot-teacher.ts`: `WITH_TEACHER` reads the teacher's first and last name with a slot; `withTeacherName` maps it to `teacher_name` ("Vorname Nachname", `null` without a teacher) and drops the nested teacher.
  - `PrismaLessonSlotRepository.findForUser` (`GET /lesson-slots/mine`) uses both.
  - `PrismaScheduleRepository`: the list, the detail and the create and update answers name their slots' teachers (decision P1; the week grid reads the list).
  - `school-records.ts`: a new `SlotWithTeacher`; `ScheduleWithClassesAndSlots`, `ScheduleDetails` and `MyLessonSlot` use it.
  - Swagger: the descriptions of `/lesson-slots/mine`, `GET /schedules` and `GET /schedules/:id` name `teacher_name` (decision P3).
- **Frontend:**
  - `myLessons(slots, ownUserId)` keeps `teacher`, but not on the signed-in teacher's own lessons (risk R1); `todaysLessons` passes it on.
  - The "Heute" panel shows class · room · teacher; the calendar's lessons (`CalendarAgenda` and the time grid's `CalendarLessonsLayer`) and the week grid (`ScheduleWeekGrid`) show the teacher after the room.
  - `CalendarView` keeps the raw slots and derives the lessons in a `computed`, so a user id that arrives late still leaves the own name out (FG1 review).

**Tests:**
- New `prisma-lesson-slot.repository.spec.ts` (3) and `prisma-schedule.repository.spec.ts` (4): the include, the mapping, `null` without a teacher, a missing schedule.
- `school-organization.e2e-spec.ts`: a student's `/lesson-slots/mine` names both teachers; a new test for the schedule list and detail, with and without a teacher, and no nested `teachers`.
- `schedules.service.spec.ts`: the new include.
- Frontend: `calendar.spec.js`, `lessons.spec.js`, `TodayLessons.spec.js`, `SchedulesView.spec.js`, `CalendarView.spec.js` (the time grid names another teacher, not the signed-in one), new `CalendarAgenda.spec.js` (2).
- All new tests failed before the change.

**Verified:**
- **S1:**
  - `lint:check`, `tsc`, `knip`, depcruise (no violations, no context cycles) clean
  - `build` passes
  - unit tests 753 of 753 (7 new)
  - `test:e2e` 42 suites, 227 of 227 (1 new)
- **S2:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build` pass; `test:coverage` 1089 of 1089 (5 new).
- **S3:** Cypress 101 of 101 (Chromium, backend `.env.test` on 3001, seeded test DB).
- **S6:** T26: `school-organization.e2e-spec.ts`, `SchedulesView.spec.js`.
- **Code review** (`code-review`, medium), 6 findings:
  - Fixed:
    - `CalendarView` computed the lessons once in `load()`; a user id set later wouldn't leave the own name out. Now a `computed` over the raw slots.
    - The new e2e test removes its slots in `finally`, and checks every slot of list and detail for a nested `teachers`.
    - The progress log (this file) was still missing when the review ran.
  - Kept:
    - The week grid names every teacher, the signed-in one too: a timetable is the class's plan, and P1 leaves the name out only on the own lessons (comment in `ScheduleWeekGrid.vue`).
    - `POST`/`PATCH`/`GET /lesson-slots(/:id)` answer without `teacher_name`. No view reads a slot from them, and Swagger names the field only where it's sent.
  - After the fixes: school-organization e2e 6 of 6, frontend checks and `test:coverage` 1089 of 1089, Cypress 101 of 101 again.

**Learned:**
- A generic mapper over a Prisma payload loses the slot type when the parameter is written as `Parameters<typeof fn>[0]`; typing the slot as its own type parameter (`T & { lesson_slots: S[] }`) keeps it.
- The global test setup mocks `useAuthStore` with a new object per call, so a component test sets the signed-in user with `mockReturnValueOnce`.

**Failed / open:**
- Nothing for FG1.

## 2026-12-09 – FG2: The task filter for documents (G5)

**Done** (`#153: feat: filter the documents by task`):
- **Backend:**
  - New `ListDocumentsQueryDto`: an optional `task_id`, a whole number from 1 (`@ApiPropertyOptional`, so Swagger lists it).
  - `GET /documents?task_id=` → `DocumentQueriesService.findAll(userId, role, taskId)` → `PrismaDocumentRepository.findAll(scope, userId, taskId)`. The filter `task_documents: { some: { task_id } }` goes next to the access scope in the same query (decision P2); `studentMaySee` and `toDocumentView` run as before. A task without visible documents gives `[]`.
  - The route's Swagger description names the filter (decision P3). `findForTask` and `/documents/by-task/:taskId` are unchanged.
- **Frontend:**
  - `fetchDocuments({ taskId })` sends `?task_id=`; without it the call is unchanged (documents page, metrics).
  - `TaskSubmissions` (the task panel) and `GradeModal` (the grading dialog, which loaded every document the same way) ask for their task's documents; `submissionsOf` stays as the check.

**Tests:**
- New `test/document-task-filter.e2e-spec.ts` (6): for a student, a classmate, a teacher and an admin the filtered answer equals today's list filtered in the browser (characterization); a student gets only their own submission, not a classmate's; the teacher gets both and no other task's; an unknown task gives `[]`; `abc`, `0`, `-1`, `1.5` are 400; the list without the filter is unchanged.
- `document-queries.characterization.spec.ts` (2): the query for a teacher and for a student with the task filter.
- Frontend: new `api/documents.spec.js` (2); `TaskSubmissions.spec.js`, `GradeModal.spec.js` (the call passes the task id); `domainStores.spec.js` (the store passes `{ taskId }` and no argument through).
- All new tests failed before the change.

**Verified:**
- **S1:**
  - `lint:check`, `tsc`, `knip`, depcruise (no violations, no context cycles) clean
  - `build` passes
  - unit tests 755 of 755 (2 new)
  - `test:e2e` 43 suites, 233 of 233 (6 new)
- **S2:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build` pass; `test:coverage` 1092 of 1092 (5 new).
- **S3:** Cypress 101 of 101.
- **S6:** T74 / UC-13, UC-23: `document-task-filter.e2e-spec.ts`, `TaskSubmissions.spec.js`, `GradeModal.spec.js`.
- **Code review** (`code-review`, medium), 4 findings:
  - Fixed:
    - `afterAll` deletes only the tasks `beforeAll` created, so a failed setup shows its own error.
    - The store test covers the call without arguments again; the store passes its arguments through unchanged (`...args`).
  - Kept:
    - `?task_id=` with an empty value is a 400, like any other value that isn't a whole number from 1; the frontend never sends it.
    - "Orphaned upload files": uploads are stored as `file_blob` in the database, so deleting the rows leaves no files.

**Learned:**
- The login allows 3 a minute, so an e2e test with four users takes its tokens from `AuthService.issueTokenFor`, as `task-member-rights.e2e-spec.ts` does.
- The e2e suites run one after another on one database (`maxWorkers: 1`); a test that leaves tasks behind can change what later suites see. One full run had a single failure whose test wasn't logged; the next two full runs were green, and so was the one after the new test started deleting its tasks.

**Failed / open:**
- Nothing for FG2.

## 2026-12-09 – FG3: The roles in another person's profile (G6)

**Done** (`#153: feat: the roles in another person's profile`):
- **Backend:**
  - New `application/role-names.ts`: `ROLE_NAMES` selects the role names by role id (like the login, review M37); `withRoleNames` turns the rows into `roles: string[]` (decision P4).
  - `PrismaUserRepository.findSummary` selects them; `UserSummary` follows; `UsersService.findOne` (`GET /users/:id`) maps them. Still only with `manage_users`.
  - Swagger: the route's description names `roles` (decision P3).
- **Frontend:** `UserProfileView` shows another person's roles as chips in the UI language (`role.<name>`, the name itself for an unknown role), each label once. The own profile is unchanged (decision P4).

**Tests:**
- New `prisma-user.repository.summary.spec.ts` (1): the select with the role names by role id.
- `users.service.characterization.spec.ts` (1): `findOne` gives `roles` and no `user_roles`.
- `admin-management.e2e-spec.ts` (1): an admin reads `roles` of a teacher and the superuser; a student gets 403.
- `UserProfileView.spec.js`: the chips "Lehrer" and "Admin" on another person's profile; one chip for two names with the same label.
- The unit and component tests failed before the change. The e2e test was written before the change but first run after it.

**Verified:**
- **S1:**
  - `lint:check`, `tsc`, `knip`, depcruise (no violations, no context cycles) clean
  - `build` passes
  - unit tests 757 of 757 (2 new)
  - `test:e2e` 43 suites, 234 of 234 (1 new)
- **S2:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build` pass; `test:coverage` 1093 of 1093 (1 new, 1 extended).
- **S3:** Cypress 101 of 101 (before the review fix, which only changes the chips' list).
- **S6:** T27: `admin-management.e2e-spec.ts`, `UserProfileView.spec.js`.
- **Code review** (`code-review`, medium), 2 findings:
  - Fixed: the chips used their label as the key; two roles with the same label would have given a duplicate key. Each label now shows once.
  - Kept: the own profile shows one role from the auth store, as decision P4 says.

**Learned:**
- `findSummary` had one caller (`findOne`), so the new select changed no other answer.

**Failed / open:**
- Nothing for FG3.

## 2026-12-09 – FG4: Docs, thesis and final verification

**Done:**
- Fix `ddadf67` (`#153: fix: the task filter test leaves no notifications behind`): `act` found that `document-task-filter.e2e-spec.ts` left Laura's "Du wurdest zur Aufgabe … hinzugefügt" notification behind. `task-rules.e2e-spec.ts` reads that user's first such notification, so it failed whenever the filter suite ran first. This was also the unexplained single failure in FG2. The test now deletes its notifications (by a stamp in the task titles, and the uploads' "(Task #id)") as well as its documents and tasks; afterwards the test database holds none of them.
- Docs commit (`#153: docs: the teacher names, the document filter and the roles in the thesis alignment`):
  - `THESIS_ALIGNMENT.md`: T26 (FG1), T27 (FG3), T74 (FG2) name the new evidence and tests.
  - `FOLLOW_UP_PLAN.md`: G4, G5 and G6 marked done with commits and decisions; struck through in the suggested order.
  - `README.md` / `README.de.md`: checked; they don't describe these reads, so nothing changed.
  - `TEACHER_DOCS_ROLES_GOALS.md`: every box of the Definition of done ticked except your manual check.

**Verified:**
- **S5:** `act`, all four jobs green:
  - backend-tests 757
  - backend-e2e 234 (green after the fix; the first run had the failure above)
  - frontend-tests (1093)
  - frontend-e2e (Cypress, Chrome) 101 of 101
- **S1–S3** as in FG3; since then only the e2e test's cleanup changed.
- **S6:**
  - T26: `school-organization.e2e-spec.ts`, `SchedulesView.spec.js`
  - T27: `admin-management.e2e-spec.ts`, `UserProfileView.spec.js`
  - T74: `document-task-filter.e2e-spec.ts`, `TaskSubmissions.spec.js`, `GradeModal.spec.js`

**Learned:**
- An `act` job that fails leaves its containers running; one of them holds port 5433, so the normal test database can't start until they are removed.
- An e2e test on the shared database has to remove every row it causes, notifications included, not only the ones it created itself.

**Decision D1** (asked during the manual check): the admin's account card gets "Profil ansehen".
- Done (`#153: feat: open a person's profile from the admin's accounts`): `UserAccountCard` shows "Profil ansehen" next to "Konto bearbeiten" and "Konto löschen" and opens `/profile/<id>`; texts in German and English.
- Tests: new `UserAccountCard.spec.js` (2): the three buttons in order, the click opens the profile. Both failed before the change.
- Verified: frontend `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build`; `test:coverage` 1095 of 1095; Cypress 101 of 101; `act` frontend-tests (1095) and frontend-e2e (101 of 101) green. The backend didn't change, so its `act` jobs from above stand.
- Code review (`code-review`, low): no findings.

**Manual check** (2026-12-09, dev DB, app on `localhost:5173`), passed:
- the teacher in the week grid, the "Heute" panel and the calendar
- a task's submissions as a student and as a teacher
- another person's roles in their profile, reached through the new button

**Failed / open:**
- Nothing for FG4. Every box of the plan is ticked.
