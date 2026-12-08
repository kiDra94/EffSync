import { remaining, formatRemaining } from './remaining';
import { i18n, setLocale } from '@/i18n';

// FE3 (P3), FE4 (both languages): the time left until a deadline
describe('remaining', () => {
  const now = new Date(2026, 10, 17, 14, 30);
  const plus = (ms) => new Date(now.getTime() + ms);
  const MIN = 60000;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;
  const text = (deadline) => formatRemaining(remaining(deadline, now), i18n.global.t);
  afterEach(() => setLocale('de'));

  it('is null without a deadline', () => {
    expect(remaining(null, now)).toBeNull();
  });

  it('shows days and hours when a day or more is left', () => {
    expect(text(plus(DAY + 9 * HOUR + 29 * MIN))).toBe('1 Tag, 9 Std.');
    expect(text(plus(3 * DAY + 4 * HOUR))).toBe('3 Tage, 4 Std.');
    expect(text(plus(2 * DAY))).toBe('2 Tage');
  });

  it('shows hours and minutes on the last day', () => {
    expect(text(plus(5 * HOUR + 20 * MIN))).toBe('5 Std., 20 Min.');
    expect(text(plus(HOUR))).toBe('1 Std.');
  });

  it('shows minutes in the last hour, at least one', () => {
    expect(text(plus(12 * MIN))).toBe('12 Min.');
    expect(text(plus(10 * 1000))).toBe('1 Min.');
  });

  it('measures the time since a past deadline', () => {
    expect(remaining(plus(-(2 * DAY + 3 * HOUR)), now).past).toBe(true);
    expect(text(plus(-(2 * DAY + 3 * HOUR)))).toBe('2 Tage, 3 Std.');
  });

  it('speaks English too', () => {
    setLocale('en');
    expect(text(plus(3 * DAY + 4 * HOUR))).toBe('3 days, 4 h');
    expect(text(plus(5 * HOUR + 20 * MIN))).toBe('5 h, 20 min');
  });
});
