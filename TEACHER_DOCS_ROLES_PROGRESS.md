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
