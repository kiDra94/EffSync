// FE3 (usability point P3), FE4: how much time is left until a deadline.
const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

/**
 * { parts: [{ key, n }], past } for a deadline: days and hours, hours and
 * minutes, or minutes (at least one); past=true when the deadline has passed
 * (the parts are then the time since). Null without a deadline.
 */
export function remaining(deadline, now = new Date()) {
    if (!deadline) return null;
    const diff = new Date(deadline) - now;
    const span = Math.abs(diff);
    const d = Math.floor(span / DAY);
    const h = Math.floor((span % DAY) / HOUR);
    const m = Math.floor((span % HOUR) / MIN);
    let parts;
    if (d > 0) parts = [{ key: 'remaining.days', n: d }, ...(h ? [{ key: 'remaining.hours', n: h }] : [])];
    else if (h > 0) parts = [{ key: 'remaining.hours', n: h }, ...(m ? [{ key: 'remaining.minutes', n: m }] : [])];
    else parts = [{ key: 'remaining.minutes', n: Math.max(m, 1) }];
    return { parts, past: diff < 0 };
}

/** "1 Tag, 9 Std." / "1 day, 9 h" with the given t(). */
export const formatRemaining = (result, t) => result.parts.map(({ key, n }) => t(key, n)).join(', ');
