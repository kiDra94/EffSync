import { STATUSES, statusOf, priorityOf, PRIORITY_TONES } from './taskStatus';

// FE3 (decision I1): one place for the status and priority labels
describe('taskStatus', () => {
  it('lists the five statuses in board order with the approved labels', () => {
    expect(STATUSES.map((s) => [s.id, s.label])).toEqual([
      ['TODO', 'Offen'], ['IN_PROGRESS', 'In Arbeit'], ['IN_REVIEW', 'In Prüfung'], ['ON_HOLD', 'Pausiert'], ['COMPLETED', 'Erledigt'],
    ]);
  });

  it('falls back to Offen for an unknown status', () => {
    expect(statusOf('NOPE').id).toBe('TODO');
    expect(statusOf('IN_REVIEW')).toMatchObject({ label: 'In Prüfung', tone: 'review' });
  });

  it('maps the four priorities to the traffic light (T20, T58)', () => {
    expect([1, 2, 3, 4].map((id) => priorityOf(id).tone)).toEqual(['low', 'mid', 'high', 'urgent']);
    expect(priorityOf('4').label).toBe('Dringend');
    expect(Object.keys(PRIORITY_TONES)).toHaveLength(4);
    expect(priorityOf(null)).toBeNull();
    expect(priorityOf(9)).toBeNull();
  });
});
