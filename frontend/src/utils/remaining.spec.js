import { remaining } from './remaining';

// FE3 (P3): the time left until a deadline, for the deadline box and the form hint
describe('remaining', () => {
  const now = new Date(2026, 10, 17, 14, 30);
  const plus = (ms) => new Date(now.getTime() + ms);
  const MIN = 60000;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;

  it('is null without a deadline', () => {
    expect(remaining(null, now)).toBeNull();
  });

  it('shows days and hours when a day or more is left', () => {
    expect(remaining(plus(DAY + 9 * HOUR + 29 * MIN), now)).toEqual({ text: '1 Tag, 9 Std.', past: false });
    expect(remaining(plus(3 * DAY + 4 * HOUR), now)).toEqual({ text: '3 Tage, 4 Std.', past: false });
    expect(remaining(plus(2 * DAY), now)).toEqual({ text: '2 Tage', past: false });
  });

  it('shows hours and minutes on the last day', () => {
    expect(remaining(plus(5 * HOUR + 20 * MIN), now)).toEqual({ text: '5 Std., 20 Min.', past: false });
    expect(remaining(plus(HOUR), now)).toEqual({ text: '1 Std.', past: false });
  });

  it('shows minutes in the last hour, at least one', () => {
    expect(remaining(plus(12 * MIN), now)).toEqual({ text: '12 Min.', past: false });
    expect(remaining(plus(10 * 1000), now)).toEqual({ text: '1 Min.', past: false });
  });

  it('measures the time since a past deadline', () => {
    expect(remaining(plus(-(2 * DAY + 3 * HOUR)), now)).toEqual({ text: '2 Tage, 3 Std.', past: true });
  });
});
