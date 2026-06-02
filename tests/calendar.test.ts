import { describe, it, expect } from 'vitest';
import { buildMonthCells, isoDateKey, tasksToEvents } from '../src/lib/calendar';
import type { Project } from '../src/types';

const calProj: Project = {
  id: 'p',
  name: 'P',
  tag: 'T',
  owner: 'o',
  code: 'C',
  accent: '#2563eb',
  stages: [
    {
      name: 'S',
      tasks: [
        { id: 'soon', name: 'soon', status: 'done', remark: '', completionDate: '2026-06-01', leadTimeDays: 4 },
        { id: 'late', name: 'late', status: 'done', remark: '', completionDate: '2026-05-20', leadTimeDays: 1 },
        { id: 'none', name: 'none', status: 'active', remark: '' },
      ],
    },
  ],
};

describe('buildMonthCells', () => {
  it('pads leading blanks to the first weekday (June 2026 starts Monday)', () => {
    const cells = buildMonthCells(2026, 5);
    // June 1, 2026 is a Monday → one leading blank for Sunday.
    expect(cells[0]).toBeNull();
    expect(cells[1]).toBe(1);
  });

  it('produces a grid whose length is a multiple of 7', () => {
    const cells = buildMonthCells(2026, 5);
    expect(cells.length % 7).toBe(0);
  });

  it('contains all 30 days of June', () => {
    const days = buildMonthCells(2026, 5).filter((d): d is number => d !== null);
    expect(days).toHaveLength(30);
    expect(days[29]).toBe(30);
  });

  it('handles February of a leap year (29 days)', () => {
    const days = buildMonthCells(2024, 1).filter((d): d is number => d !== null);
    expect(days).toHaveLength(29);
  });
});

describe('isoDateKey', () => {
  it('zero-pads month and day', () => {
    expect(isoDateKey(2026, 5, 2)).toBe('2026-06-02');
  });

  it('keeps two-digit days intact', () => {
    expect(isoDateKey(2026, 5, 15)).toBe('2026-06-15');
  });
});

describe('tasksToEvents', () => {
  const events = tasksToEvents([calProj], { today: '2026-06-02', reminderLeadDays: 2 });

  it('keys events by trigger date and skips undated tasks', () => {
    expect(events['2026-06-05']).toHaveLength(1);
    expect(events['2026-05-21']).toHaveLength(1);
    expect(Object.keys(events)).toHaveLength(2);
  });

  it('colours overdue events red and others with the project accent', () => {
    expect(events['2026-05-21'][0].overdue).toBe(true);
    expect(events['2026-05-21'][0].c).toBe('#f43f5e');
    expect(events['2026-06-05'][0].c).toBe('#2563eb');
  });
});
