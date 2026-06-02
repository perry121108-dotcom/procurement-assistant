import { describe, it, expect } from 'vitest';
import { buildNotifications } from '../src/lib/notifications';
import { INITIAL_PROJECTS } from '../src/data/seed';

const OPTS = { today: '2026-06-02', reminderLeadDays: 2 };

describe('buildNotifications', () => {
  const notes = buildNotifications(INITIAL_PROJECTS, OPTS);

  it('surfaces overdue and dueSoon but not upcoming reminders', () => {
    // seed: 廠商資料(trigger 05-30, overdue) + EMC done(trigger 06-02, dueSoon);
    // 廠商樣機(trigger 06-05) is 3 days out → upcoming → excluded.
    expect(notes).toHaveLength(2);
    expect(notes.every((n) => n.klass !== 'upcoming')).toBe(true);
  });

  it('includes an overdue alert', () => {
    expect(notes.some((n) => n.klass === 'overdue')).toBe(true);
  });

  it('widens with a larger reminder window', () => {
    const wide = buildNotifications(INITIAL_PROJECTS, { today: '2026-06-02', reminderLeadDays: 5 });
    expect(wide.length).toBeGreaterThan(notes.length);
  });
});
