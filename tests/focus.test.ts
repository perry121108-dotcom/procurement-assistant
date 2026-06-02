import { describe, it, expect } from 'vitest';
import { buildDailyFocus } from '../src/lib/focus';
import type { Project } from '../src/types';

const TODAY = '2026-06-02';

const proj: Project = {
  id: 'p',
  name: 'P',
  tag: 'T',
  owner: 'o',
  code: 'C',
  accent: '#000',
  stages: [
    {
      name: 'S1',
      tasks: [
        { id: 'a', name: 'overdue', status: 'received', remark: 'r', completionDate: '2026-05-28', leadTimeDays: 2 },
        { id: 'b', name: 'dueSoon', status: 'done', remark: '', completionDate: '2026-05-30', leadTimeDays: 3 },
        { id: 'c', name: 'upcoming', status: 'done', remark: '', completionDate: '2026-06-01', leadTimeDays: 10 },
        { id: 'e', name: 'followup', status: 'followup', remark: 'f' },
      ],
    },
  ],
};

const dupProj: Project = {
  id: 'q',
  name: 'Q',
  tag: 'T',
  owner: 'o',
  code: 'C',
  accent: '#000',
  stages: [
    {
      name: 'S',
      tasks: [{ id: 'x', name: 'both', status: 'followup', remark: '', completionDate: '2026-05-20', leadTimeDays: 1 }],
    },
  ],
};

describe('buildDailyFocus', () => {
  const focus = buildDailyFocus([proj], { today: TODAY, reminderLeadDays: 2 });

  it('includes followup, overdue and dueSoon but not upcoming', () => {
    expect(focus.map((f) => f.taskId).sort()).toEqual(['a', 'b', 'e']);
  });

  it('orders overdue before dueSoon before followup', () => {
    expect(focus.map((f) => f.reason)).toEqual(['overdue', 'dueSoon', 'followup']);
  });

  it('is empty when nothing is pending', () => {
    expect(buildDailyFocus([], { today: TODAY, reminderLeadDays: 2 })).toHaveLength(0);
  });
});

describe('buildDailyFocus dedup', () => {
  it('keeps the higher-priority reason for a task that is both followup and overdue', () => {
    const focus = buildDailyFocus([dupProj], { today: TODAY, reminderLeadDays: 2 });
    expect(focus).toHaveLength(1);
    expect(focus[0].reason).toBe('overdue');
  });
});
