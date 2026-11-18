// FE3 (usability point P3): how much time is left until a deadline.
const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

const unit = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/**
 * { text, past } for a deadline: "1 Tag, 9 Std.", "5 Std., 20 Min." or
 * "12 Min.", with past=true when the deadline has passed (the text is then the
 * time since). Null without a deadline.
 */
export function remaining(deadline, now = new Date()) {
    if (!deadline) return null;
    const diff = new Date(deadline) - now;
    const span = Math.abs(diff);
    const d = Math.floor(span / DAY);
    const h = Math.floor((span % DAY) / HOUR);
    const m = Math.floor((span % HOUR) / MIN);
    let text;
    if (d > 0) text = unit(d, 'Tag', 'Tage') + (h ? `, ${h} Std.` : '');
    else if (h > 0) text = `${h} Std.` + (m ? `, ${m} Min.` : '');
    else text = `${Math.max(m, 1)} Min.`;
    return { text, past: diff < 0 };
}
