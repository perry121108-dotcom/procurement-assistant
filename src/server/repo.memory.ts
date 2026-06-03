import type { Project, Task } from '../types';
import {
  addStage,
  addTask,
  deleteProject,
  deleteStage,
  deleteTask,
  makeProject,
  renameProject,
  renameStage,
  renameTask,
  setTaskRemark,
  setTaskStatus,
} from '../lib/projects';
import { pickAccent } from '../data/palette';
import type { NewProjectBody, ReminderRow, TaskPatchBody } from './model';
import type { ProjectRepo } from './repo';
import { computeTaskTrigger } from './triggers';

interface MemState {
  projects: Project[];
  reminders: ReminderRow[];
  seq: number;
}

function getProject(st: MemState, pid: string): Project | null {
  return st.projects.find((p) => p.id === pid) ?? null;
}

function stageIndex(project: Project, name: string): number {
  return project.stages.findIndex((s) => s.name === name);
}

function findTask(st: MemState, pid: string, tid: string): { project: Project; task: Task } | null {
  const project = getProject(st, pid);
  if (!project) return null;
  for (const stage of project.stages) {
    const task = stage.tasks.find((t) => t.id === tid);
    if (task) return { project, task };
  }
  return null;
}

function syncReminder(st: MemState, project: Project, task: Task): void {
  st.reminders = st.reminders.filter((r) => r.taskId !== task.id);
  const trig = computeTaskTrigger(task, project.name);
  if (!trig) return;
  st.reminders.push({ reminderId: 'r' + ++st.seq, taskId: task.id, triggerDate: trig.triggerDate, reminderContent: trig.content, isCompleted: false });
}

function mPatchTask(st: MemState, pid: string, tid: string, patch: TaskPatchBody, today: string): Task | null {
  if (patch.status !== undefined) st.projects = setTaskStatus(st.projects, pid, tid, patch.status, today);
  if (patch.remark !== undefined) st.projects = setTaskRemark(st.projects, pid, tid, patch.remark);
  if (patch.name !== undefined) st.projects = renameTask(st.projects, pid, tid, patch.name);
  const found = findTask(st, pid, tid);
  if (!found) return null;
  syncReminder(st, found.project, found.task);
  return found.task;
}

function mRenameStage(st: MemState, pid: string, from: string, to: string): Project | null {
  const project = getProject(st, pid);
  if (!project) return null;
  const idx = stageIndex(project, from);
  if (idx < 0) return project;
  st.projects = renameStage(st.projects, pid, idx, to);
  return getProject(st, pid);
}

function mDeleteStage(st: MemState, pid: string, name: string): Project | null {
  const project = getProject(st, pid);
  if (!project) return null;
  const idx = stageIndex(project, name);
  if (idx >= 0) st.projects = deleteStage(st.projects, pid, idx);
  return getProject(st, pid);
}

function mAddTask(st: MemState, pid: string, stageName: string, name: string): Project | null {
  const project = getProject(st, pid);
  if (!project) return null;
  const idx = stageIndex(project, stageName);
  if (idx < 0) return project;
  st.projects = addTask(st.projects, pid, idx, name);
  return getProject(st, pid);
}

/** In-memory ProjectRepo — used by tests and as a zero-dependency fallback. */
export function createMemoryRepo(seed: Project[] = []): ProjectRepo {
  const st: MemState = { projects: structuredClone(seed), reminders: [], seq: 0 };
  for (const p of st.projects) for (const s of p.stages) for (const t of s.tasks) syncReminder(st, p, t);

  return {
    listProjects: () => Promise.resolve(st.projects),
    createProject: (b: NewProjectBody) => {
      const p = makeProject({ name: b.name, tag: b.tag ?? '新案', code: b.code ?? 'NEW-0000' }, pickAccent(st.projects.length));
      st.projects = [...st.projects, p];
      return Promise.resolve(p);
    },
    renameProject: (pid, name) => {
      st.projects = renameProject(st.projects, pid, name);
      return Promise.resolve(getProject(st, pid));
    },
    deleteProject: (pid) => {
      const had = getProject(st, pid) !== null;
      st.projects = deleteProject(st.projects, pid);
      return Promise.resolve(had);
    },
    addStage: (pid, name) => {
      st.projects = addStage(st.projects, pid, name);
      return Promise.resolve(getProject(st, pid));
    },
    renameStage: (pid, from, to) => Promise.resolve(mRenameStage(st, pid, from, to)),
    deleteStage: (pid, name) => Promise.resolve(mDeleteStage(st, pid, name)),
    addTask: (pid, stageName, name) => Promise.resolve(mAddTask(st, pid, stageName, name)),
    deleteTask: (pid, tid) => {
      const before = findTask(st, pid, tid) !== null;
      st.projects = deleteTask(st.projects, pid, tid);
      st.reminders = st.reminders.filter((r) => r.taskId !== tid);
      return Promise.resolve(before);
    },
    patchTask: (pid, tid, patch, today) => Promise.resolve(mPatchTask(st, pid, tid, patch, today)),
    listReminders: () => Promise.resolve(st.reminders),
  };
}
