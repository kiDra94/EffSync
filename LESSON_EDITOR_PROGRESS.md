# Lesson Editor Progress – EffSync

Log for issue #156 (plan: [LESSON_EDITOR_GOALS.md](LESSON_EDITOR_GOALS.md)). One entry per milestone.

## 2026-12-09 – LE1: The API refuses overlapping and invalid lessons (P1)

**Done** (`#156: feat: the API refuses overlapping lessons`):
- New `domain/lesson-overlap.ts`:
  - `collisionOf` finds another lesson that is on the same weekday and has the same lesson number or overlapping times. Touching lessons are fine, and the slot itself is skipped.
  - `endsAfterStart` checks the times; `timeOf` reads the time of day (UTC, seconds included).
- `LessonSlotRepository`:
  - `findOnDay(scheduleId, dayOfWeek)`
  - `missingReferences({ schedule, subject, room, teacher })`; a teacher is a row of `teachers`
  - `lockSchedule(scheduleId)` (`SELECT … FOR UPDATE` on the timetable)
- `LessonSlotService.create` and `update` check and write in one unit of work:
  - a missing reference → 400 "Fach 99 nicht gefunden" (also Stundenplan, Raum, Lehrkraft)
  - an end not after the start → 400
  - after locking the timetable, a collision → 409 "Überschneidet sich mit der 8. Stunde (14:50–15:40) an diesem Tag"
- `update` merges the change with the stored lesson:
  - a field left out is kept; a field sent as `null` is cleared
  - only a change of timetable, weekday, number or times runs the time checks, so a new room doesn't trip over an old overlap (R1)
- DTO: `lesson_number` `@Min(1)`. Swagger: the create and change descriptions name the 409 and the 400s.

**Tests:**
- New `lesson-overlap.spec.ts` (8).
- `lesson-slots.service.spec.ts` (11 new): overlap, same number, end before start, missing references, an update in its own place, an update with the stored times, a cleared time, a move to another day, only a room, the lock before the read, a missing number in the message.
- `school-organization.e2e-spec.ts` (3 new):
  - 409 for an overlap and the same number; touching lessons, another weekday and an update in place are fine; two POSTs at once give one 201 and one 409
  - 400 for end = start, number 0, and an unknown timetable, subject, room or teacher (user 4 has no teacher profile)
  - 403 for a teacher
- Before the change: the overlap and the 400 tests failed (the old API created both lessons, and the end-before-start one); the 403 test passed (characterization).

**Verified:**
- **S1:**
  - `lint:check`, `tsc`, `knip`, depcruise clean
  - `build` passes
  - unit tests 777 of 777 (19 new)
  - `test:e2e` 43 suites, 237 of 237 (3 new)
- **S2, S3:** unchanged (no frontend change).
- **S6:** T26 is still Implemented; `school-organization.e2e-spec.ts` pins the writes.
- **Code review** (`code-review`, high), 7 findings, all fixed:
  - A check and a write at the same time could both pass. Now one transaction that locks the timetable row before it reads the day; a unit test pins the order. The e2e test with two POSTs doesn't force the race: it passed without the lock too, so the unit test is what pins it.
  - Any change re-ran the overlap check against old data, so a new room was refused for a lesson that already overlapped (seed). Now only changes that place the lesson are checked.
  - `null` in a PATCH was checked as the old value. Now it is checked as cleared.
  - The seconds were dropped. Now the time of day is compared in milliseconds.
  - "der null. Stunde" for a lesson without a number. Now "einer Stunde".
  - The 400 test removes a lesson that got through by mistake.
  - The room-only unit test didn't assert anything about the check. Now it asserts that there is no time check and no lock.

**Learned:**
- `PrismaUnitOfWork.run` joins an open transaction, so the repository's `$queryRaw … FOR UPDATE` and the reads run in the same transaction without passing a client around.
