/** The Monday of the date's week. */
export function getWeekStart(dateInput) {
  const date = new Date(dateInput);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(date.setDate(diff));
}

/** The date's ISO 8601 week number. */
export function getIsoWeek(dateInput) {
  const date = new Date(dateInput);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
  const week1 = new Date(date.getFullYear(), 0, 4);
  return 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7);
}

/**
 * The date as YYYY-MM-DD in local time, or an empty string for an invalid date.
 */
export function formatDateKey(dateInput) {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * The date moved to the day of a YYYY-MM-DD key, keeping its time of day: a
 * task dragged to another day of the calendar.
 */
export function setDateKeepingTime(originalDateInput, targetDateKey) {
  const [targetYear, targetMonth, targetDay] = targetDateKey.split('-').map(Number);
  const base = originalDateInput ? new Date(originalDateInput) : new Date();

  if (Number.isNaN(base.getTime())) {
    const fallback = new Date();
    fallback.setHours(12, 0, 0, 0);
    fallback.setFullYear(targetYear, targetMonth - 1, targetDay);
    return fallback.toISOString();
  }

  const moved = new Date(base);
  moved.setFullYear(targetYear, targetMonth - 1, targetDay);
  return moved.toISOString();
}

/** The weekday counted from Monday: Monday 0 … Sunday 6 (M28). */
export function weekdayIndex(dateInput) {
  return (new Date(dateInput).getDay() + 6) % 7;
}

/** The date key `days` days later (earlier when negative); null without a key (M28). */
export function shiftDateKey(dateKey, days) {
  if (!dateKey) return null;
  const [year, month, day] = dateKey.split('-').map(Number);
  return formatDateKey(new Date(year, month - 1, day + days));
}

/** The seven days from the week's start, each with its date and key. */
export function getWeekDays(weekStartInput) {
  return Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(weekStartInput);
    date.setDate(date.getDate() + index);

    return {
      date,
      dateKey: formatDateKey(date),
      isToday: formatDateKey(date) === formatDateKey(new Date()),
    };
  });
}
