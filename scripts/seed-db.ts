// One-off: load the demo board into SQLite so the live API returns rich data.
import { PrismaClient } from '@prisma/client';
import type { Project } from '../src/types';
import { INITIAL_PROJECTS } from '../src/data/seed';
import { computeTriggerDate } from '../src/lib/reminders';

const prisma = new PrismaClient();

function taskCreates(p: Project) {
  const rows = [];
  let sortOrder = 0;
  for (const s of p.stages)
    for (const t of s.tasks)
      rows.push({
        taskId: t.id,
        stageName: s.name,
        taskName: t.name,
        status: t.status,
        completionDate: t.completionDate ?? null,
        leadTimeDays: t.leadTimeDays ?? null,
        latestRemark: t.remark,
        sortOrder: sortOrder++,
      });
  return rows;
}

async function insertProject(p: Project): Promise<void> {
  await prisma.project.create({
    data: { projectId: p.id, projectName: p.name, tag: p.tag, code: p.code, accent: p.accent, tasks: { create: taskCreates(p) } },
  });
}

async function insertReminders(): Promise<void> {
  const dated = await prisma.projectTask.findMany({ include: { project: true } });
  for (const t of dated) {
    if (!t.completionDate || t.leadTimeDays === null) continue;
    const triggerDate = computeTriggerDate(t.completionDate, t.leadTimeDays);
    const content = `【${t.project.projectName}】請追蹤「${t.taskName}」進度`;
    await prisma.systemReminder.create({ data: { taskId: t.taskId, triggerDate, reminderContent: content } });
  }
}

async function main(): Promise<void> {
  await prisma.systemReminder.deleteMany();
  await prisma.projectTask.deleteMany();
  await prisma.project.deleteMany();
  for (const p of INITIAL_PROJECTS) await insertProject(p);
  await insertReminders();
  console.log(`seeded projects=${await prisma.project.count()} reminders=${await prisma.systemReminder.count()}`);
  await prisma.$disconnect();
}

main();
