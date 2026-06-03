import type { PrismaClient } from '@prisma/client';
import type { Project, Stage, StatusKey, Task } from '../types';
import { newProjectStages } from '../data/seed';
import { pickAccent } from '../data/palette';
import type { NewProjectBody, ReminderRow, TaskPatchBody } from './model';
import type { ProjectRepo } from './repo';
import type { UserRepo } from './userRepo';
import { computeTaskTrigger } from './triggers';

interface TaskRow {
  taskId: string;
  stageName: string;
  taskName: string;
  status: string;
  completionDate: string | null;
  leadTimeDays: number | null;
  latestRemark: string;
}

function rowToTask(r: TaskRow): Task {
  return {
    id: r.taskId,
    name: r.taskName,
    status: r.status as StatusKey,
    remark: r.latestRemark,
    completionDate: r.completionDate ?? undefined,
    leadTimeDays: r.leadTimeDays ?? undefined,
  };
}

function groupStages(rows: TaskRow[]): Stage[] {
  const order: string[] = [];
  const byStage = new Map<string, Task[]>();
  for (const r of rows) {
    if (!byStage.has(r.stageName)) {
      byStage.set(r.stageName, []);
      order.push(r.stageName);
    }
    byStage.get(r.stageName)?.push(rowToTask(r));
  }
  return order.map((name) => ({ name, tasks: byStage.get(name) ?? [] }));
}

interface ProjectRowWithTasks {
  projectId: string;
  projectName: string;
  tag: string;
  code: string;
  accent: string;
  tasks: TaskRow[];
}

function toProject(p: ProjectRowWithTasks): Project {
  return { id: p.projectId, name: p.projectName, tag: p.tag, owner: '採購', code: p.code, accent: p.accent, stages: groupStages(p.tasks) };
}

function templateTaskCreates(stages: Stage[]) {
  const out = [];
  let sortOrder = 0;
  for (const s of stages)
    for (const t of s.tasks)
      out.push({ stageName: s.name, taskName: t.name, status: t.status, latestRemark: t.remark, sortOrder: sortOrder++ });
  return out;
}

function buildTaskUpdate(patch: TaskPatchBody, currentCompletion: string | null, today: string) {
  const data: { status?: string; latestRemark?: string; completionDate?: string; taskName?: string } = {};
  if (patch.remark !== undefined) data.latestRemark = patch.remark;
  if (patch.name !== undefined) data.taskName = patch.name;
  if (patch.status !== undefined) {
    data.status = patch.status;
    const completes = patch.status === 'done' || patch.status === 'received';
    if (completes && !currentCompletion) data.completionDate = today;
  }
  return data;
}

const TASK_INCLUDE = { tasks: { orderBy: { sortOrder: 'asc' as const } } };

async function listProjectsP(prisma: PrismaClient): Promise<Project[]> {
  const rows = await prisma.project.findMany({ include: TASK_INCLUDE, orderBy: { createdAt: 'asc' } });
  return rows.map(toProject);
}

async function createProjectP(prisma: PrismaClient, body: NewProjectBody): Promise<Project> {
  const accent = pickAccent(await prisma.project.count());
  const created = await prisma.project.create({
    data: {
      projectName: body.name,
      tag: body.tag ?? '新案',
      code: body.code ?? 'NEW-0000',
      accent,
      tasks: { create: templateTaskCreates(newProjectStages()) },
    },
    include: TASK_INCLUDE,
  });
  return toProject(created);
}

async function syncReminderRow(prisma: PrismaClient, task: Task, projectName: string): Promise<void> {
  await prisma.systemReminder.deleteMany({ where: { taskId: task.id } });
  const trig = computeTaskTrigger(task, projectName);
  if (!trig) return;
  await prisma.systemReminder.create({ data: { taskId: task.id, triggerDate: trig.triggerDate, reminderContent: trig.content } });
}

async function patchTaskP(prisma: PrismaClient, pid: string, tid: string, patch: TaskPatchBody, today: string): Promise<Task | null> {
  const existing = await prisma.projectTask.findFirst({ where: { taskId: tid, projectId: pid } });
  if (!existing) return null;
  const data = buildTaskUpdate(patch, existing.completionDate, today);
  const updated = await prisma.projectTask.update({ where: { taskId: tid }, data });
  const project = await prisma.project.findUnique({ where: { projectId: pid } });
  const task = rowToTask(updated);
  await syncReminderRow(prisma, task, project?.projectName ?? '');
  return task;
}

async function getProjectP(prisma: PrismaClient, pid: string): Promise<Project | null> {
  const row = await prisma.project.findUnique({ where: { projectId: pid }, include: TASK_INCLUDE });
  return row ? toProject(row) : null;
}

async function nextSortOrder(prisma: PrismaClient, pid: string): Promise<number> {
  const agg = await prisma.projectTask.aggregate({ where: { projectId: pid }, _max: { sortOrder: true } });
  return (agg._max.sortOrder ?? -1) + 1;
}

async function renameProjectP(prisma: PrismaClient, pid: string, name: string): Promise<Project | null> {
  await prisma.project.update({ where: { projectId: pid }, data: { projectName: name } });
  return getProjectP(prisma, pid);
}

async function deleteProjectP(prisma: PrismaClient, pid: string): Promise<boolean> {
  try {
    await prisma.project.delete({ where: { projectId: pid } });
    return true;
  } catch {
    return false;
  }
}

async function addStageP(prisma: PrismaClient, pid: string, name: string): Promise<Project | null> {
  const sortOrder = await nextSortOrder(prisma, pid);
  await prisma.projectTask.create({ data: { projectId: pid, stageName: name, taskName: '新任務', status: 'notstarted', sortOrder } });
  return getProjectP(prisma, pid);
}

async function renameStageP(prisma: PrismaClient, pid: string, from: string, to: string): Promise<Project | null> {
  await prisma.projectTask.updateMany({ where: { projectId: pid, stageName: from }, data: { stageName: to } });
  return getProjectP(prisma, pid);
}

async function deleteStageP(prisma: PrismaClient, pid: string, name: string): Promise<Project | null> {
  await prisma.projectTask.deleteMany({ where: { projectId: pid, stageName: name } });
  return getProjectP(prisma, pid);
}

async function addTaskP(prisma: PrismaClient, pid: string, stageName: string, name: string): Promise<Project | null> {
  const sortOrder = await nextSortOrder(prisma, pid);
  await prisma.projectTask.create({ data: { projectId: pid, stageName, taskName: name, status: 'notstarted', sortOrder } });
  return getProjectP(prisma, pid);
}

async function deleteTaskP(prisma: PrismaClient, _pid: string, tid: string): Promise<boolean> {
  try {
    await prisma.projectTask.delete({ where: { taskId: tid } });
    return true;
  } catch {
    return false;
  }
}

async function listRemindersP(prisma: PrismaClient): Promise<ReminderRow[]> {
  const rows = await prisma.systemReminder.findMany({ orderBy: { triggerDate: 'asc' } });
  return rows.map((r) => ({
    reminderId: r.reminderId,
    taskId: r.taskId,
    triggerDate: r.triggerDate,
    reminderContent: r.reminderContent,
    isCompleted: r.isCompleted,
  }));
}

/** Production UserRepo backed by Prisma. */
export function createPrismaUserRepo(prisma: PrismaClient): UserRepo {
  return {
    findByUsername: (username) => prisma.user.findUnique({ where: { username } }),
    findById: (id) => prisma.user.findUnique({ where: { id } }),
    create: (username, passwordHash) => prisma.user.create({ data: { username, passwordHash } }),
  };
}

/** Production ProjectRepo backed by Prisma + SQLite (PDF three-table schema). */
export function createPrismaRepo(prisma: PrismaClient): ProjectRepo {
  return {
    listProjects: () => listProjectsP(prisma),
    createProject: (body) => createProjectP(prisma, body),
    renameProject: (pid, name) => renameProjectP(prisma, pid, name),
    deleteProject: (pid) => deleteProjectP(prisma, pid),
    addStage: (pid, name) => addStageP(prisma, pid, name),
    renameStage: (pid, from, to) => renameStageP(prisma, pid, from, to),
    deleteStage: (pid, name) => deleteStageP(prisma, pid, name),
    addTask: (pid, stageName, name) => addTaskP(prisma, pid, stageName, name),
    deleteTask: (pid, tid) => deleteTaskP(prisma, pid, tid),
    patchTask: (pid, tid, patch, today) => patchTaskP(prisma, pid, tid, patch, today),
    listReminders: () => listRemindersP(prisma),
  };
}
