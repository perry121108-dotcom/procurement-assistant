import type { Task } from '../types';
import { computeTriggerDate } from '../lib/reminders';

export interface TriggerResult {
  triggerDate: string;
  content: string;
}

/**
 * Reminder trigger for a task (PDF §四): Trigger Date = Completion + Lead Time.
 * Returns null when the task is not yet datable (no completion date / lead time).
 */
export function computeTaskTrigger(task: Task, projectName: string): TriggerResult | null {
  if (!task.completionDate || task.leadTimeDays === undefined) return null;
  return {
    triggerDate: computeTriggerDate(task.completionDate, task.leadTimeDays),
    content: `【${projectName}】請追蹤「${task.name}」進度`,
  };
}
