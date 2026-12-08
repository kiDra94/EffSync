import { dueLabel, formatDue } from './dueLabel';

// FE3 (P2, decision I1), FE4 (keys instead of text): the urgency chip on task cards
describe('dueLabel', () => {
  const now = new Date(2026, 10, 17, 14, 0); // Tue 17.11.2026, 14:00 local
  const at = (d, h = 23, m = 59) => new Date(2026, 10, d, h, m);

  it('has no chip without a deadline or for a finished task', () => {
    expect(dueLabel(null, { now })).toBeNull();
    expect(dueLabel(at(18), { now, done: true })).toBeNull();
  });

  it('is red for today and tomorrow', () => {
    expect(dueLabel(at(17, 18), { now })).toEqual({ key: 'due.today', tone: 'overdue', icon: 'alert' });
    expect(dueLabel(at(18), { now })).toEqual({ key: 'due.tomorrow', tone: 'overdue', icon: 'alert' });
  });

  it('is amber from 2 to 7 days', () => {
    expect(dueLabel(at(20), { now })).toEqual({ key: 'due.inDays', n: 3, tone: 'soon', icon: 'clock' });
    expect(dueLabel(at(24), { now })).toEqual({ key: 'due.inDays', n: 7, tone: 'soon', icon: 'clock' });
  });

  it('has no chip more than a week ahead', () => {
    expect(dueLabel(at(25), { now })).toBeNull();
  });

  it('counts overdue calendar days', () => {
    expect(dueLabel(at(17, 9), { now })).toEqual({ key: 'due.overdueToday', tone: 'overdue', icon: 'alert' });
    expect(dueLabel(at(16), { now })).toEqual({ key: 'due.overdueDays', n: 1, tone: 'overdue', icon: 'alert' });
    expect(dueLabel(at(13, 12), { now })).toEqual({ key: 'due.overdueDays', n: 4, tone: 'overdue', icon: 'alert' });
  });

  it('accepts ISO strings', () => {
    expect(dueLabel(at(18).toISOString(), { now }).key).toBe('due.tomorrow');
  });
});

// #147 FE9: the deadline box names the date with the year
describe('formatDeadline', () => {
  it('names weekday, full date and time in both languages', async () => {
    const { formatDeadline } = await import('./dueLabel');
    const date = new Date(2026, 10, 18, 23, 59);
    expect(formatDeadline(date, 'de')).toBe('Mi, 18.11.2026, 23:59');
    expect(formatDeadline(date, 'en')).toBe('Wed 18 Nov 2026, 23:59');
    expect(formatDeadline(null, 'de')).toBe('Kein Termin');
    // FE9 review: the same function as formatDue, with the year
    expect(formatDue(date, 'de', { year: true })).toBe('Mi, 18.11.2026, 23:59');
  });
});

describe('formatDue', () => {
  it('formats weekday, date and time the German way by default', () => {
    expect(formatDue(new Date(2026, 10, 18, 23, 59))).toBe('Mi, 18.11., 23:59');
  });

  it('says that there is no deadline', () => {
    expect(formatDue(null)).toBe('Kein Termin');
  });
});
