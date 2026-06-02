import type { Project, Reminder } from '../types';
import { buildReminders, type ReminderOptions } from './reminders';

/** Actionable alerts = reminders that are overdue or due within the lead window. */
export function buildNotifications(projects: Project[], opts: ReminderOptions): Reminder[] {
  return buildReminders(projects, opts).filter((r) => r.klass !== 'upcoming');
}
