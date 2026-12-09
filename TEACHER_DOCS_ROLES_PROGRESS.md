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
