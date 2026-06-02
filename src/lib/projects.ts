import type { Project, StatusKey, Task } from '../types';
import { newProjectStages } from '../data/seed';

/** Immutably replace one task (matched by id) inside one project. */
function mapTaskInProjects(projects: Project[], pid: string, tid: string, fn: (t: Task) => Task): Project[] {
  return projects.map((p) =>
    p.id !== pid
      ? p
      : { ...p, stages: p.stages.map((s) => ({ ...s, tasks: s.tasks.map((tk) => (tk.id === tid ? fn(tk) : tk)) })) },
  );
}

/**
 * Update a task's status. On transition to a completed/sent state (`done` or
 * `received`) the completion date is stamped with `today` if not already set,
 * which is what drives the reminder engine's trigger computation.
 */
export function setTaskStatus(projects: Project[], pid: string, tid: string, status: StatusKey, today: string): Project[] {
  return mapTaskInProjects(projects, pid, tid, (t) => {
    const next: Task = { ...t, status };
    const completes = status === 'done' || status === 'received';
    if (completes && !t.completionDate) next.completionDate = today;
    return next;
  });
}

export function setTaskRemark(projects: Project[], pid: string, tid: string, remark: string): Project[] {
  return mapTaskInProjects(projects, pid, tid, (t) => ({ ...t, remark }));
}

export function setTaskCompletionDate(projects: Project[], pid: string, tid: string, date: string): Project[] {
  return mapTaskInProjects(projects, pid, tid, (t) => ({ ...t, completionDate: date }));
}

export function setTaskLeadTime(projects: Project[], pid: string, tid: string, days: number): Project[] {
  return mapTaskInProjects(projects, pid, tid, (t) => ({ ...t, leadTimeDays: Math.max(0, days) }));
}

export interface NewProjectInput {
  name: string;
  tag: string;
  code: string;
}

/** Build a fresh project seeded with the standard stage template. */
export function makeProject(input: NewProjectInput): Project {
  return {
    id: 'p' + Date.now(),
    name: input.name,
    tag: input.tag,
    code: input.code,
    owner: '陳采購',
    accent: '#0891b2',
    stages: newProjectStages(),
  };
}
