/**
 * #147 FE7: today's lessons for the dashboard's "Heute" panel, sorted by start,
 * the running one marked. `day_of_week` counts Monday as 1 to Sunday as 7
 * (CreateLessonSlotDto); start and end are times of day without a zone, which
 * the backend returns as UTC times on 1970-01-01.
 */
import { myLessons } from '@/utils/calendar';

const pad = (n) => String(n).padStart(2, '0');

/**
 * Today's lessons; `now` marks the one going on (FE11). The slots are read
 * once, by the calendar's myLessons; the signed-in user's id leaves their own
 * name out (#153 FG1).
 */
export function todaysLessons(slots, now = new Date(), ownUserId = null) {
    const today = (now.getDay() + 6) % 7;
    const clock = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    return myLessons(slots, ownUserId)
        .filter((lesson) => lesson.dayOfWeek === today)
        .map((lesson) => ({
            id: lesson.id,
            start: lesson.startTime,
            end: lesson.endTime,
            subject: lesson.subject,
            room: lesson.room,
            className: lesson.className,
            teacher: lesson.teacher,
            now: lesson.startTime <= clock && clock < lesson.endTime,
        }));
}
