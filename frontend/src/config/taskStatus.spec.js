import { STATUSES, statusOf, priorityOf, PRIORITY_TONES } from './taskStatus';
import { i18n, setLocale } from '@/i18n';
import { PRIORITIES, priorityLabel } from './priorities';

// FE3 (decision I1), FE4 (labels as message keys): statuses and priorities
describe('taskStatus', () => {
  const { t } = i18n.global;

  it('lists the five statuses in board order with the approved labels', () => {
    expect(STATUSES.map((s) => [s.id, t(s.labelKey)])).toEqual([
      ['TODO', 'Offen'], ['IN_PROGRESS', 'In Arbeit'], ['IN_REVIEW', 'In Prüfung'], ['ON_HOLD', 'Pausiert'], ['COMPLETED', 'Erledigt'],
    ]);
  });

  it('falls back to Offen for an unknown status', () => {
    expect(statusOf('NOPE').id).toBe('TODO');
    expect(statusOf('IN_REVIEW')).toMatchObject({ labelKey: 'status.review', tone: 'review' });
  });

  it('maps the four priorities to the traffic light (T20, T58)', () => {
    expect([1, 2, 3, 4].map((id) => priorityOf(id).tone)).toEqual(['low', 'mid', 'high', 'urgent']);
    expect(t(priorityOf('4').labelKey)).toBe('Dringend');
    expect(Object.keys(PRIORITY_TONES)).toHaveLength(4);
    expect(priorityOf(null)).toBeNull();
    expect(priorityOf(9)).toBeNull();
  });

  it('gives the older screens translated priority labels too (one source)', () => {
    setLocale('en');
    expect(PRIORITIES.map((p) => p.label)).toEqual(['Low', 'Medium', 'High', 'Urgent']);
    expect(priorityLabel(3)).toBe('High');
    setLocale('de');
    expect(priorityLabel(3)).toBe('Hoch');
  });
});
