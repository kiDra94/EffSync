// The time grid the week and day views share (M28, out of CalendarView)

/** Half-hour slots from 00:00 to 23:30. */
export const TIME_SLOTS = Array.from(
  { length: 48 },
  (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`,
);

/** One half hour in the grid; the week view's hour rows are twice this (FE11 review). */
export const SLOT_HEIGHT_PX = 30;
const DEFAULT_SCROLL_TIME = '07:30';

/**
 * HH:MM of a lesson slot's time, given as an ISO date-time or a time; the
 * fallback without one, 08:00 for one that isn't text (as before M28).
 */
export function timeOfDay(isoTime, fallback) {
  if (!isoTime) return fallback;
  try {
    return isoTime.includes('T') ? isoTime.split('T')[1].substring(0, 5) : isoTime.substring(0, 5);
  } catch {
    return '08:00';
  }
}

/**
 * Where a lesson sits in the grid, by its minutes (#147 FE11: a start such as
 * 08:55 isn't a half-hour slot, which put the lesson above the grid).
 */
export function lessonStyle(lesson) {
  const minutes = (time) => {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  };
  const start = minutes(lesson.startTime);
  return {
    top: `${(start / 30) * SLOT_HEIGHT_PX}px`,
    height: `${Math.max(30, minutes(lesson.endTime) - start) / 30 * SLOT_HEIGHT_PX}px`,
  };
}

/**
 * Scrolls a timetable to the school morning (07:30); the day headers sit
 * above it since the manual check of M28.
 */
export function scrollToDefaultTime(element) {
  if (!element) return;
  const slotIndex = TIME_SLOTS.indexOf(DEFAULT_SCROLL_TIME);
  element.scrollTop = Math.max(0, slotIndex * SLOT_HEIGHT_PX - 8);
}
