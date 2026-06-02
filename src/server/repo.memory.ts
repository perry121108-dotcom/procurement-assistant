import type { Project, Task } from '../types';
import { makeProject, setTaskRemark, setTaskStatus } from '../lib/projects';
import type { NewProjectBody, ReminderRow, TaskPatchBody } from './model';
import type { ProjectRepo } from './repo';
import { computeTaskTrigger } from './triggers';

function findTask(projects: Project[], pid: string, tid: string): { project: Project; task: Task } | null {
  const project = projects.find((p) => p.id === pid);
  if (!project) return null;
  for (const stage of project.stages) {
    const task = stage.tasks.find((t) => t.id === tid);
    if (task) return { project, task };
  }
  return null;
}

/** In-memory ProjectRepo — used by tests and as a zero-dependency fallback. */
export function createMemoryRepo(seed: Project[] = []): ProjectRepo {
  let projects: Project[] = structuredClone(seed);
  let reminders: ReminderRow[] = [];
  let seq = 0;

  const syncReminder = (project: Project, task: Task): void => {
    reminders = reminders.filter((r) => r.taskId !== task.id);
    const trig = computeTaskTrigger(task, project.name);
    if (!trig) return;
    reminders.push({ reminderId: 'r' + ++seq, taskId: task.id, triggerDate: trig.triggerDate, reminderContent: trig.content, isCompleted: false });
  };

  for (const p of projects) for (const s of p.stages) for (const t of s.tasks) syncReminder(p, t);

  return {
    async listProjects() {
      return projects;
    },
    async createProject(body: NewProjectBody) {
      const p = makeProject({ name: body.name, tag: body.tag ?? '新案', code: body.code ?? 'NEW-0000' });
      projects = [...projects, p];
      return p;
    },
    async patchTask(pid: string, tid: string, patch: TaskPatchBody, today: string) {
      if (patch.status !== undefined) projects = setTaskStatus(projects, pid, tid, patch.status, today);
      if (patch.remark !== undefined) projects = setTaskRemark(projects, pid, tid, patch.remark);
      const found = findTask(projects, pid, tid);
      if (!found) return null;
      syncReminder(found.project, found.task);
      return found.task;
    },
    async listReminders() {
      return reminders;
    },
  };
}
