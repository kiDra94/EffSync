import { dueLabel, formatDue } from './dueLabel';

// FE3 (P2, decision I1): the urgency chip on task cards and lists
describe('dueLabel', () => {
  const now = new Date(2026, 10, 17, 14, 0); // Tue 17.11.2026, 14:00 local
  const at = (d, h = 23, m = 59) => new Date(2026, 10, d, h, m);

  it('has no chip without a deadline or for a finished task', () => {
    expect(dueLabel(null, { now })).toBeNull();
    expect(dueLabel(at(18), { now, done: true })).toBeNull();
  });

  it('is red for today and tomorrow', () => {
    expect(dueLabel(at(17, 18), { now })).toEqual({ text: 'heute fällig', tone: 'overdue', icon: 'alert' });
    expect(dueLabel(at(18), { now })).toEqual({ text: 'morgen fällig', tone: 'overdue', icon: 'alert' });
  });

  it('is amber from 2 to 7 days', () => {
    expect(dueLabel(at(20), { now })).toEqual({ text: 'in 3 Tagen', tone: 'soon', icon: 'clock' });
    expect(dueLabel(at(24), { now })).toEqual({ text: 'in 7 Tagen', tone: 'soon', icon: 'clock' });
  });

  it('has no chip more than a week ahead', () => {
    expect(dueLabel(at(25), { now })).toBeNull();
  });

  it('counts overdue calendar days, singular and plural', () => {
    expect(dueLabel(at(17, 9), { now })).toEqual({ text: 'seit heute überfällig', tone: 'overdue', icon: 'alert' });
    expect(dueLabel(at(16), { now })).toEqual({ text: 'Überfällig seit 1 Tag', tone: 'overdue', icon: 'alert' });
    expect(dueLabel(at(13, 12), { now })).toEqual({ text: 'Überfällig seit 4 Tagen', tone: 'overdue', icon: 'alert' });
  });

  it('accepts ISO strings', () => {
    expect(dueLabel(at(18).toISOString(), { now }).text).toBe('morgen fällig');
  });
});

describe('formatDue', () => {
  it('formats weekday, date and time the German way', () => {
    expect(formatDue(new Date(2026, 10, 18, 23, 59))).toBe('Mi, 18.11., 23:59');
  });

  it('says "Kein Termin" without a deadline', () => {
    expect(formatDue(null)).toBe('Kein Termin');
  });
});
