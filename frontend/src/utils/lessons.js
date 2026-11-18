/**
 * #147 FE7: today's lessons for the dashboard's "Heute" panel, sorted by start,
 * the running one marked. `day_of_week` counts Monday as 1 to Sunday as 7
 * (CreateLessonSlotDto); start and end are times of day without a zone, which
 * the backend returns as UTC times on 1970-01-01.
 */
import { timeOfDay } from '@/components/calendar/timetable';

// the calendar's reading of a time of day, so both show the same times
const timeOf = (value) => timeOfDay(value, null);
const pad = (n) => String(n).padStart(2, '0');

export function todaysLessons(slots, now = new Date()) {
    const today = now.getDay() || 7;
    const clock = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    return (slots ?? [])
        .filter((slot) => slot.day_of_week === today && slot.start_time && slot.end_time)
        .map((slot) => {
            const start = timeOf(slot.start_time);
            const end = timeOf(slot.end_time);
            return {
                id: slot.slot_id,
                start,
                end,
                subject: slot.subject_name ?? null,
                room: slot.room_name ?? null,
                className: slot.class_name ?? null,
                now: start <= clock && clock < end,
            };
        })
        .sort((a, b) => a.start.localeCompare(b.start));
}
