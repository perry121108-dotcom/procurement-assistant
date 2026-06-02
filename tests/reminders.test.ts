import { describe, it, expect } from 'vitest';
import { buildReminders, classifyReminder, computeTriggerDate } from '../src/lib/reminders';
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
        { id: 'd', name: 'nodate', status: 'active', remark: '' },
      ],
    },
  ],
};

describe('computeTriggerDate', () => {
  it('is completion date plus lead days', () => {
    expect(computeTriggerDate('2026-05-30', 3)).toBe('2026-06-02');
  });
});

describe('classifyReminder', () => {
  it('flags a past trigger as overdue', () => {
    expect(classifyReminder('2026-06-01', TODAY, 2)).toBe('overdue');
  });

  it('flags today as dueSoon', () => {
    expect(classifyReminder('2026-06-02', TODAY, 2)).toBe('dueSoon');
  });

  it('flags within the lead window as dueSoon', () => {
    expect(classifyReminder('2026-06-04', TODAY, 2)).toBe('dueSoon');
  });

  it('flags beyond the window as upcoming', () => {
    expect(classifyReminder('2026-06-05', TODAY, 2)).toBe('upcoming');
  });
});

describe('buildReminders', () => {
  const reminders = buildReminders([proj], { today: TODAY, reminderLeadDays: 2 });

  it('excludes tasks without dates', () => {
    expect(reminders).toHaveLength(3);
  });

  it('sorts by trigger date ascending', () => {
    expect(reminders.map((r) => r.taskId)).toEqual(['a', 'b', 'c']);
  });

  it('computes daysUntil and class', () => {
    expect(reminders[0].klass).toBe('overdue');
    expect(reminders[1].daysUntil).toBe(0);
    expect(reminders[2].klass).toBe('upcoming');
  });
});
