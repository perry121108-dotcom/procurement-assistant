// Pure month-grid math + data-derived milestone events for the calendar view.
import type { Project } from '../types';
import { classifyReminder, computeTriggerDate, flattenTasks, type ReminderOptions } from './reminders';

export interface CalEvent {
  t: string;
  c: string;
  tag: string;
  overdue: boolean;
}

const OVERDUE_COLOR = '#f43f5e';

export const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'] as const;

/**
 * Build a 7-column month grid. Leading blanks pad to the first weekday and
 * trailing blanks complete the final week, so `cells.length` is a multiple
 * of 7. `month` is 0-indexed (June = 5), matching `Date`.
 */
export function buildMonthCells(year: number, month: number): Array<number | null> {
  const startDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/** ISO `YYYY-MM-DD` key for a day in the given (0-indexed) month. */
export function isoDateKey(year: number, month: number, day: number): string {
  const mm = String(month + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

/**
 * Derive calendar events from task trigger dates (completion + lead time),
 * keyed by ISO date. Overdue triggers render red; others use the project accent.
 */
export function tasksToEvents(projects: Project[], opts: ReminderOptions): Record<string, CalEvent[]> {
  const out: Record<string, CalEvent[]> = {};
  for (const { project, task } of flattenTasks(projects)) {
    if (task.completionDate === undefined || task.leadTimeDays === undefined) continue;
    const date = computeTriggerDate(task.completionDate, task.leadTimeDays);
    const overdue = classifyReminder(date, opts.today, opts.reminderLeadDays) === 'overdue';
    const event: CalEvent = { t: task.name, c: overdue ? OVERDUE_COLOR : project.accent, tag: project.tag, overdue };
    (out[date] ??= []).push(event);
  }
  return out;
}
