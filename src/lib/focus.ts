import type { FocusEntry, FocusReason, Project, Reminder } from '../types';
import { buildReminders, flattenTasks, type ReminderOptions, type TaskCtx } from './reminders';

export type FocusOptions = ReminderOptions;

const REASON_RANK: Record<FocusReason, number> = { overdue: 0, dueSoon: 1, followup: 2 };

function reminderToFocus(r: Reminder): FocusEntry {
  return {
    taskId: r.taskId,
    projectId: r.projectId,
    projectName: r.projectName,
    tag: r.tag,
    stageName: r.stageName,
    taskName: r.taskName,
    remark: r.remark,
    reason: r.klass === 'overdue' ? 'overdue' : 'dueSoon',
    daysUntil: r.daysUntil,
  };
}

function followupToFocus(ctx: TaskCtx): FocusEntry {
  const { project, stage, task } = ctx;
  return {
    taskId: task.id,
    projectId: project.id,
    projectName: project.name,
    tag: project.tag,
    stageName: stage.name,
    taskName: task.name,
    remark: task.remark,
    reason: 'followup',
    daysUntil: null,
  };
}

/** Keep the higher-priority reason when the same task surfaces twice. */
function consider(map: Map<string, FocusEntry>, entry: FocusEntry): void {
  const existing = map.get(entry.taskId);
  if (!existing || REASON_RANK[entry.reason] < REASON_RANK[existing.reason]) map.set(entry.taskId, entry);
}

/** Daily focus = followup tasks ∪ overdue/dueSoon reminders, deduped by task. */
export function buildDailyFocus(projects: Project[], opts: FocusOptions): FocusEntry[] {
  const byTask = new Map<string, FocusEntry>();
  for (const r of buildReminders(projects, opts)) {
    if (r.klass !== 'upcoming') consider(byTask, reminderToFocus(r));
  }
  for (const ctx of flattenTasks(projects)) {
    if (ctx.task.status === 'followup') consider(byTask, followupToFocus(ctx));
  }
  return [...byTask.values()].sort((a, b) => REASON_RANK[a.reason] - REASON_RANK[b.reason]);
}
