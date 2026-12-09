# Lesson Editor Goals – EffSync

Issue #156, branch `156-edit-lessons-in-the-timetable` (from `development` at `b0067c4`, which has the merged #153). Analysis date: 2026-12-09.

This file plans G3 in [FOLLOW_UP_PLAN.md](FOLLOW_UP_PLAN.md): adding, changing and deleting lessons in the timetable itself. The earlier plans and their logs stay unchanged. Progress is logged in [LESSON_EDITOR_PROGRESS.md](LESSON_EDITOR_PROGRESS.md), created in milestone LE1.

Status: **plan approved 2026-12-09, including the proposals P1–P5; LE1–LE3 done, manual check passed 2026-12-09.**

## Summary

Today a timetable's lessons can only be entered through the API. A timetable without lessons says "Unterrichtsstunden lassen sich in der App noch nicht eintragen."

After this work:
- **Edit mode:** the timetable detail has a "Stunden bearbeiten" button for the people who manage timetables.
  - In edit mode, every lesson in the week grid opens a dialog to change or delete it.
  - Every day gets a "+ Stunde" button that opens the same dialog to add one.
- **Dialog fields:** weekday, lesson number, start and end, plus subject, room and teacher, which are optional.
- **Overlaps:** a lesson that overlaps another lesson of the same timetable is refused, both in the form and by the API.
- **After saving:** the grid shows the change at once, with the teacher's name from #153.

Three milestones get there, and every commit keeps CI green:
1. **LE1:** the API refuses overlapping and invalid lessons (backend).
2. **LE2:** the lesson dialog and the grid's edit mode (frontend).
3. **LE3:** Cypress, docs, thesis alignment, the final verification and your manual check.

No schema change, no migration, no new dependency.

## 1. Analysis

### 1.1 What exists

| Part | Today |
|---|---|
| API | `POST /lesson-slots`, `PATCH /lesson-slots/:id` (`manage_classes`, WRITE) and `DELETE /lesson-slots/:id` (`manage_classes`, EXECUTE). The reads need `view_schedules`. |
| DTO | `schedule_id` required, `day_of_week` 1–7, `lesson_number` an integer. `subject_id`, `teacher_id`, `room_id`, `start_time` and `end_time` are optional; the times are ISO strings (`@IsDateString`), stored as `time`. |
| Service | `LessonSlotService` only checks that the slot exists (404). It has no overlap check, no end-after-start check, and no check that the subject, room, teacher or schedule exists. |
| Frontend API | `api/lessonSlots.js` already has `createLessonSlot`, `updateLessonSlot` and `deleteLessonSlot` (marked `@public`, unused). |
| Grid | `ScheduleWeekGrid.vue` lists each day's lessons sorted by start, read-only. It has no hour rows, so an "empty hour" to click doesn't exist (proposal P2). |
| View | `SchedulesView.vue` shows the detail from the schedule list (`scheduleStore.items`), with `canManage` = admin, superuser or director, as for creating and deleting timetables. |
| Teachers | `GET /classes/assignable` (used by the class form) answers the rows of the `teachers` table with their names. It is allowed for managers and teachers (proposal P3). |

### 1.2 Times

- The seed stores times as `1970-01-01T08:00:00Z`.
- `timeOfDay` reads `HH:MM` from the string without time zone conversion.
- So the dialog sends `1970-01-01THH:MM:00.000Z` and shows what it reads back. A time never moves by the browser's time zone.

### 1.3 Thesis claims touched

- **T26** (classes, subjects, timetables and rooms): timetables can now be filled in the app.

### 1.4 Risks found

- **R1 Existing overlaps.** The dev seed has two lessons on the same day, both 08:00–08:50 (lesson numbers 1 and 6). The check only runs on create and update, for the lesson that is written. Old data stays readable, and changing such a lesson asks you to fix the overlap.
- **R2 A missing subject, room, teacher or schedule.** The foreign key fails. LE1 first pins what the API answers today. If that is a 500, it becomes a 400 with a German message.
- **R3 Role versus permission.** The frontend shows edit mode by role, but the API decides by `manage_classes`. A user who has the role but not the permission gets the 403 as a message in the dialog, not a broken page. This is the same as the timetable form today.

## 2. Definition of done

- [x] The API refuses a lesson that overlaps another lesson of the same timetable on the same weekday with 409 and a German message. The overlap is in time, or the same lesson number. A lesson doesn't conflict with itself when it is changed. (unit and e2e)
- [x] The API refuses an end before or equal to the start, and a lesson number below 1, with 400. A missing subject, room, teacher or timetable is a 400, not a 500. (e2e)
- [x] Creating, changing and deleting still need `manage_classes`; a teacher without it gets 403. (e2e)
- [x] The timetable detail has an edit mode for managers only; others see the grid as before. (component test)
- [x] The dialog adds, changes and deletes a lesson, refuses an overlap and an end before the start before sending, and shows the server's message. (component tests)
- [x] After saving or deleting, the grid shows the change without a page reload. (component test)
- [x] Cypress: one lesson added, changed and deleted end to end as admin.
- [x] de and en texts; the empty timetable no longer says that lessons can't be entered.
- [x] CI is green: backend lint, build, unit and e2e tests; the frontend jobs and Cypress, run locally with `act`.
- [x] `THESIS_ALIGNMENT.md` T26 names the new tests; G3 in `FOLLOW_UP_PLAN.md` is marked done.
- [x] Your manual check: add, change and delete a lesson as admin, the overlap message, and a teacher's read-only view.

## 3. Constraints

1. **The thesis in `thesis/` is the source of truth and read-only.**
2. **Always ask, never assume.** A decision this file doesn't cover goes to you and into the Decisions log.
3. **Never push.** Commit locally only, until you say so.
4. **Commit like a human:** `#156: <type>: <description>`, optionally a few short bullet lines, no `Co-Authored-By` or `Claude-Session` trailers.
5. **English** for code, comments, docs, commits and this file. Backend messages stay German (L4).
6. **Scope:** the lesson-slot writes, the timetable detail and its dialog. No schema change, no new dependency, no change to who may read or write what.
7. **Databases:** tests only on the disposable test database (port 5433). Never on the dev DB.

## 4. Milestones

### Standard checks

- **S1 Backend:** `npm run lint` (0 errors), `tsc`, `knip`, depcruise, `npm run build`, `npm test`, and `npm run test:e2e` against the test database.
- **S2 Frontend:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `test:coverage`, `build`.
- **S3 Cypress:** all specs against the backend on the seeded test database (`.env.test`, port 3001).
- **S5 CI:** all jobs of `.github/workflows/ci.yml`, run locally with `act`.
- **S6 Thesis:** T26 is still Implemented, pinned by a named test.

### Milestones

- [x] **LE1: The API refuses overlapping and invalid lessons** (proposal P1)
  - Why: the form's check can be bypassed, and the API is the source of truth.
  - Tests first:
    - characterization e2e: today's answer for an unknown `subject_id`, `room_id`, `teacher_id` and `schedule_id`
    - `lesson-slots.service.spec.ts`:
      - overlap in time and with the same lesson number → 409
      - touching lessons (08:50 end, 08:50 start) are fine
      - another weekday or another timetable is fine
      - an update ignores the slot itself
      - an update that only changes the room keeps the stored day and times for the check
    - e2e (`school-organization.e2e-spec.ts`):
      - 409 on an overlap
      - 400 for end ≤ start, `lesson_number` 0, and an unknown subject, room, teacher or timetable
      - 403 for a teacher without `manage_classes`
      - every created slot deleted in `finally`
  - Steps:
    1. `LessonSlotRepository.findInSchedule(scheduleId, dayOfWeek)` reads the day's slots.
    2. `LessonSlotService.create` and `update` merge the update with the stored slot, check end after start, then check the day's other slots. A conflict throws `ConflictException` and names the other lesson's number and time.
    3. The DTO gets `@Min(1)` on `lesson_number`. If the characterization shows a 500, unknown references become a 400 (a check before the write, or the existing Prisma error mapping).
    4. The `ApiOperation` descriptions name the 409 and the 400s.
  - Done when: S1 and S6 pass (S2 and S3 unchanged).

- [x] **LE2: The lesson dialog and the grid's edit mode** (proposals P2–P5)
  - Why: managers can fill a timetable without the API.
  - Tests first:
    - `LessonSlotDialog.spec.js`:
      - adding sends the right body, including `1970-01-01THH:MM:00.000Z`
      - editing prefills and sends a PATCH
      - deleting asks once, then deletes
      - an overlap and an end before the start are refused before sending
      - the server's 409/403 message is shown
    - `ScheduleWeekGrid.spec.js`:
      - in edit mode the lessons are buttons, and every day has "+ Stunde" with its weekday
      - outside edit mode it is unchanged
    - `SchedulesView.spec.js`:
      - the edit button is shown for managers only
      - after saving, the timetable is reloaded and the grid shows the new lesson
      - the empty timetable offers to add the first lesson
    - store test: the lesson-slot store's create, update and remove
  - Steps:
    1. `lessonSlotStore`: `add`, `edit`, `remove` with the existing API functions; drop their `@public` marks.
    2. New `components/schedules/LessonSlotDialog.vue` (`UiDialog`):
       - fields: weekday, lesson number, start, end; subject, room and teacher with "—" for none
       - the overlap check against the timetable's other slots
       - delete with a confirm step
    3. `ScheduleWeekGrid.vue`: an `editable` prop; the events `edit(slot)` and `add(day)`.
    4. `SchedulesView.vue`:
       - a "Stunden bearbeiten" / "Fertig" toggle
       - loads the teachers from `GET /classes/assignable` once when edit mode starts
       - reloads the timetables after a save
       - new empty-state texts
    5. de and en texts.
  - Done when: S2 and S3 pass.

- [x] **LE3: Cypress, docs, thesis and final verification**
  - Steps:
    1. New `frontend/cypress/e2e/lesson-editor.cy.js`: as admin, open the test seed's timetable, add a lesson, change its room, delete it. The spec removes what it created, even when it fails.
    2. `README.md` and `README.de.md`: checked; only changed where they describe timetables.
    3. `THESIS_ALIGNMENT.md` T26; `FOLLOW_UP_PLAN.md` G3 marked done with the commit hashes.
    4. Full verification S1–S6 and `act`.
    5. Ask you for the manual check (section 2, last box).
  - Done when every box in section 2 is ticked and the evidence is in LESSON_EDITOR_PROGRESS.md.

## 5. Workflow per milestone

Run with the `loop` skill, one milestone after the other:

1. **Tests first.** New tests fail before the change, or are characterization tests of behavior that must stay.
2. **Implement** the steps.
3. **Verify every "Done when" point**, including the standard checks. If one fails, fix it and verify again.
4. **Review:** the `code-review` skill on the milestone's diff. Fix the findings in the same milestone, or as a small `#156: fix: …` commit after it.
5. **Log it** in LESSON_EDITOR_PROGRESS.md: date and milestone, Done (commit hashes), Verified (commands and numbers), Learned, Failed or open.
6. **Tick the checkbox** in this file.
7. **Commit like a human:** `#156: <type>: <description>`, no trailers. Never push.
8. **Next milestone.**

**Stop and ask** when a milestone hits a decision this file doesn't cover, a "Done when" can't be met, or a test contradicts the thesis.

## Proposals (approved 2026-12-09)

- **P1 The overlap check in the API too.**
  - Two lessons of the same timetable conflict when both of these hold:
    - they are on the same weekday
    - their times overlap (`start < otherEnd && otherStart < end`) or they have the same lesson number
  - Touching lessons (one ends 08:50, the next starts 08:50) are fine.
  - The API answers 409 with a German message; the form checks the same before sending, so you see it at once.
  - Not in scope: a teacher or a room booked twice across different timetables. That would be a separate gap.
- **P2 "+ Stunde" per day instead of clicking an empty hour.**
  - The week grid is a list per day, not an hour raster, so it has no empty hour to click.
  - In edit mode, each day gets a "+ Stunde" button. The dialog is prefilled with that weekday, the next lesson number, and a start at the end of the day's last lesson, with an end 50 minutes later.
  - Saturday and Sunday can be chosen in the dialog's weekday field. The grid shows them as soon as they have a lesson, as today.
- **P3 Teachers from `GET /classes/assignable`.**
  - It answers exactly the users in the `teachers` table, so every option is a valid `teacher_id`.
  - It is allowed for everyone who manages classes, and the class form already uses it.
  - `GET /users` needs `manage_users`, which a timetable manager may not have, so it isn't used. No new endpoint.
- **P4 Required and optional fields.**
  - Weekday, lesson number, start and end are required in the form. The grid sorts and places lessons by their times, so a lesson without times would be useless.
  - Subject, room and teacher are optional ("—"), as in the DTO. Without a subject the grid shows "Unterricht", as today.
  - The API keeps the times optional for other clients.
- **P5 Who sees edit mode, and how the grid updates.**
  - Edit mode is shown with the page's existing `canManage` (admin, superuser, director), the same as creating and deleting timetables. The API decides by `manage_classes` (R3).
  - After a save or delete, the view reloads the timetable list, which carries the lessons with their teacher names. There is no local patching that could differ from the server.
  - Deleting asks once inside the dialog. A lesson has no name to type, unlike a timetable.

## Decisions log

- **D0 Issue and branch** (2026-12-09): issue #156 on the new branch `156-edit-lessons-in-the-timetable`, created from `development` (`b0067c4`) after pulling `development`. The merged branch `153-teachers-week-grid-document-filter-roles` was deleted locally; GitHub had already deleted the remote branch.

## Open questions

None.
