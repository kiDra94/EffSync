/**
 * #156 LE1 (decision P1): when two lessons of a timetable collide.
 *
 * The times are `time` columns, read and written as UTC dates on 1970-01-01
 * (`1970-01-01T08:00:00.000Z`), so the time of day is the UTC one.
 */
export type SlotTimes = {
  slot_id?: number;
  day_of_week: number | null;
  lesson_number: number | null;
  start_time: Date | string | null;
  end_time: Date | string | null;
};

const DAY = 86_400_000;

/**
 * Milliseconds after midnight, or null without a time; the seconds count too,
 * as the columns keep them (LE1 review).
 */
export function timeOf(time: Date | string | null | undefined) {
  if (time === null || time === undefined) return null;
  // LE3 review: a time with a positive offset ("01:00+02:00") lies before the
  // epoch, so the remainder is negative; it wraps into the day
  return ((new Date(time).getTime() % DAY) + DAY) % DAY;
}

/** "08:00" for a time, as the week grid shows it. */
export function clockOf(time: Date | string) {
  const minutes = Math.floor((timeOf(time) ?? 0) / 60_000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

/** False only when both times are set and the end isn't after the start. */
export function endsAfterStart(
  slot: Pick<SlotTimes, "start_time" | "end_time">,
) {
  const start = timeOf(slot.start_time);
  const end = timeOf(slot.end_time);
  return start === null || end === null || end > start;
}

/**
 * The first other lesson on the same day that has the same lesson number or
 * overlaps in time; lessons that only touch (08:50 end, 08:50 start) don't.
 * The slot itself (same slot_id) is skipped, so an update doesn't collide.
 */
export function collisionOf<T extends SlotTimes>(
  slot: SlotTimes,
  sameDay: T[],
): T | undefined {
  const start = timeOf(slot.start_time);
  const end = timeOf(slot.end_time);
  return sameDay.find((other) => {
    if (slot.slot_id !== undefined && other.slot_id === slot.slot_id) {
      return false;
    }
    if (other.day_of_week !== slot.day_of_week) return false;
    if (
      slot.lesson_number !== null &&
      other.lesson_number === slot.lesson_number
    ) {
      return true;
    }
    const otherStart = timeOf(other.start_time);
    const otherEnd = timeOf(other.end_time);
    if (
      start === null ||
      end === null ||
      otherStart === null ||
      otherEnd === null
    ) {
      return false;
    }
    return start < otherEnd && otherStart < end;
  });
}
