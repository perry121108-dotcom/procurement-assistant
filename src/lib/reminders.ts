import type { Project, Reminder, ReminderClass, Stage, Task } from '../types';
import { addDays, diffDays } from './dates';

export interface TaskCtx {
  project: Project;
  stage: Stage;
  task: Task;
}

export interface ReminderOptions {
  today: string;
  reminderLeadDays: number;
}

/** Flatten the project → stage → task tree into a flat context list. */
export function flattenTasks(projects: Project[]): TaskCtx[] {
  return projects.flatMap((project) =>
    project.stages.flatMap((stage) => stage.tasks.map((task) => ({ project, stage, task }))),
  );
}

export function computeTriggerDate(completionDate: string, leadTimeDays: number): string {
  return addDays(completionDate, leadTimeDays);
}

export function classifyReminder(triggerDate: string, today: string, reminderLeadDays: number): ReminderClass {
  const d = diffDays(triggerDate, today);
  if (d < 0) return 'overdue';
  if (d <= reminderLeadDays) return 'dueSoon';
  return 'upcoming';
}

function toReminder(ctx: TaskCtx, opts: ReminderOptions): Reminder | null {
  const { project, stage, task } = ctx;
  if (task.completionDate === undefined || task.leadTimeDays === undefined) return null;
  const triggerDate = computeTriggerDate(task.completionDate, task.leadTimeDays);
  return {
    taskId: task.id,
    projectId: project.id,
    projectName: project.name,
    tag: project.tag,
    stageName: stage.name,
    taskName: task.name,
    remark: task.remark,
    completionDate: task.completionDate,
    leadTimeDays: task.leadTimeDays,
    triggerDate,
    daysUntil: diffDays(triggerDate, opts.today),
    klass: classifyReminder(triggerDate, opts.today, opts.reminderLeadDays),
  };
}

/** Reminders for every dated task, sorted by trigger date ascending. */
export function buildReminders(projects: Project[], opts: ReminderOptions): Reminder[] {
  const reminders = flattenTasks(projects)
    .map((ctx) => toReminder(ctx, opts))
    .filter((r): r is Reminder => r !== null);
  reminders.sort((a, b) => (a.triggerDate < b.triggerDate ? -1 : a.triggerDate > b.triggerDate ? 1 : 0));
  return reminders;
}
