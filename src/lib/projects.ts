import type { Project, Stage, StatusKey, Task } from '../types';
import { newProjectStages } from '../data/seed';
import { pickAccent } from '../data/palette';

/** Collision-resistant id for runtime-created tasks. */
function freshId(prefix: string): string {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/** Immutably replace one task (matched by id) inside one project. */
function mapTaskInProjects(projects: Project[], pid: string, tid: string, fn: (t: Task) => Task): Project[] {
  return projects.map((p) =>
    p.id !== pid
      ? p
      : { ...p, stages: p.stages.map((s) => ({ ...s, tasks: s.tasks.map((tk) => (tk.id === tid ? fn(tk) : tk)) })) },
  );
}

/** Immutably replace one stage (matched by index) inside one project. */
function mapStage(projects: Project[], pid: string, stageIndex: number, fn: (s: Stage) => Stage): Project[] {
  return projects.map((p) =>
    p.id !== pid ? p : { ...p, stages: p.stages.map((s, i) => (i === stageIndex ? fn(s) : s)) },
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

export function renameTask(projects: Project[], pid: string, tid: string, name: string): Project[] {
  return mapTaskInProjects(projects, pid, tid, (t) => ({ ...t, name }));
}

export function deleteTask(projects: Project[], pid: string, tid: string): Project[] {
  return projects.map((p) =>
    p.id !== pid ? p : { ...p, stages: p.stages.map((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== tid) })) },
  );
}

export function addTask(projects: Project[], pid: string, stageIndex: number, name = '新任務'): Project[] {
  const task: Task = { id: freshId('t'), name, status: 'notstarted', remark: '' };
  return mapStage(projects, pid, stageIndex, (s) => ({ ...s, tasks: [...s.tasks, task] }));
}

export function renameStage(projects: Project[], pid: string, stageIndex: number, name: string): Project[] {
  return mapStage(projects, pid, stageIndex, (s) => ({ ...s, name }));
}

export function deleteStage(projects: Project[], pid: string, stageIndex: number): Project[] {
  return projects.map((p) => (p.id !== pid ? p : { ...p, stages: p.stages.filter((_, i) => i !== stageIndex) }));
}

export function addStage(projects: Project[], pid: string, name = '新階段'): Project[] {
  const stage: Stage = { name, tasks: [{ id: freshId('t'), name: '新任務', status: 'notstarted', remark: '' }] };
  return projects.map((p) => (p.id !== pid ? p : { ...p, stages: [...p.stages, stage] }));
}

export function renameProject(projects: Project[], pid: string, name: string): Project[] {
  return projects.map((p) => (p.id !== pid ? p : { ...p, name }));
}

export function deleteProject(projects: Project[], pid: string): Project[] {
  return projects.filter((p) => p.id !== pid);
}

export interface NewProjectInput {
  name: string;
  tag: string;
  code: string;
}

/** Build a fresh project seeded with the standard stage template. */
export function makeProject(input: NewProjectInput, accent: string = pickAccent(0)): Project {
  return {
    id: 'p' + Date.now(),
    name: input.name,
    tag: input.tag,
    code: input.code,
    owner: '陳采購',
    accent,
    stages: newProjectStages(),
  };
}
