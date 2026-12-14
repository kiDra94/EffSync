/**
 * #147 FE11: the calendar's pieces (frames 10-2, 13-2): a task as a chip, the
 * month grid, the user's lessons and the titles, in the UI language.
 */
import { formatDateKey, getWeekStart, weekdayIndex } from '@/composables/useCalendarUtils';
import { timeOfDay } from '@/components/calendar/timetable';
import { PRIORITY_TONES } from '@/config/taskStatus';
import { intlLocale } from '@/i18n';
import { taskRights } from '@/utils/tasks';

const pad = (n) => String(n).padStart(2, '0');

/**
 * A task as a calendar chip: by its local date (review M28), with the time
 * unless it is midnight. The tone: done (green, check, decision K6), overdue
 * (red, warning), in review (purple, eye), else the priority's flag. A
 * locked task stays where it is; a graded submission only moves for its
 * creator (Feature #27, FE11 review). Only who may change the deadline
 * drags it (#174 SR5): the creator, a creator above, Admin and Superuser.
 */
export function calendarEvent(task, now = new Date(), userId = null, role = null, tasks = []) {
  const deadline = new Date(task.deadline);
  const done = task.status === 'COMPLETED';
  const ownSubmission = String(task.created_by) === String(userId);
  const locked = Boolean(task.is_locked) || (Boolean(task.is_student_submission_locked) && !ownSubmission);
  const overdue = !done && deadline < now;
  let tone = `prio-${PRIORITY_TONES[task.priority_id] ?? 'mid'}`;
  let icon = 'flag';
  if (done) [tone, icon] = ['done', 'done'];
  else if (overdue) [tone, icon] = ['overdue', 'overdue'];
  else if (task.status === 'IN_REVIEW') [tone, icon] = ['review', 'review'];
  return {
    id: task.task_id ?? task.id,
    title: task.title,
    dateKey: formatDateKey(deadline),
    time: deadline.getHours() || deadline.getMinutes() ? `${pad(deadline.getHours())}:${pad(deadline.getMinutes())}` : '',
    at: deadline.getTime(),
    tone,
    icon,
    // a completed task stays where it is (K6), a locked one too
    draggable: !done && !locked && taskRights({ ...task, is_locked: false, is_student_submission_locked: false }, userId, role, tasks).plan,
    task,
  };
}

/** The month as six weeks from the Monday before the first, with the days around it. */
export function monthCells(date, now = new Date()) {
  const first = new Date(date.getFullYear(), date.getMonth(), 1);
  const start = new Date(first.getFullYear(), first.getMonth(), 1 - weekdayIndex(first));
  const today = formatDateKey(now);
  return Array.from({ length: 42 }, (_, i) => {
    const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const dateKey = formatDateKey(day);
    return {
      date: day,
      dateKey,
      day: day.getDate(),
      outside: day.getMonth() !== first.getMonth(),
      weekend: weekdayIndex(day) >= 5,
      today: dateKey === today,
    };
  });
}

/**
 * The user's own lessons (decision K7, GET /lesson-slots/mine): `day_of_week`
 * 1 is Monday (the DTO), the column 0; times of day as HH:MM; sorted by start.
 * The teacher's name (#153 G4) is left out on the signed-in teacher's own
 * lessons (decision P1): `teacher_id` is the user's id (K2).
 */
export function myLessons(slots, ownUserId = null) {
  return (slots ?? [])
    .filter((slot) => slot.day_of_week >= 1 && slot.day_of_week <= 7 && slot.start_time && slot.end_time)
    .map((slot) => ({
      id: slot.slot_id,
      dayOfWeek: slot.day_of_week - 1,
      startTime: timeOfDay(slot.start_time, null),
      endTime: timeOfDay(slot.end_time, null),
      subject: slot.subject_name ?? null,
      className: slot.class_name ?? null,
      room: slot.room_name ?? null,
      teacher: ownUserId != null && slot.teacher_id === ownUserId ? null : slot.teacher_name ?? null,
    }))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
}

/** The lessons on a date's weekday. */
export const lessonsOn = (lessons, date) => lessons.filter((lesson) => lesson.dayOfWeek === weekdayIndex(date));

// 1 January 2024 was a Monday
const MONDAY = new Date(2024, 0, 1);

/** The weekdays from Monday, short ("Mo", "Mon"), in the UI language. */
export function weekdayNames(language, width = 'short') {
  const format = new Intl.DateTimeFormat(intlLocale(language), { weekday: width });
  return Array.from({ length: 7 }, (_, i) => format.format(new Date(2024, 0, MONDAY.getDate() + i)).replace(/\.$/, ''));
}

/** The toolbar's title: "November 2026", "16.–22. November 2026", "Dienstag, 17. November 2026", "2026". */
export function calendarTitle(view, date, language) {
  const locale = intlLocale(language);
  if (view === 'year') return String(date.getFullYear());
  if (view === 'month') return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(date);
  if (view === 'day') return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  const start = getWeekStart(date);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).formatRange(start, end);
}
