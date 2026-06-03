import type { Project, Task } from '../types';
import type { NewProjectBody, ReminderRow, TaskPatchBody } from './model';

/**
 * Storage-agnostic board repository. The Fastify app depends only on this
 * interface; production wires the Prisma implementation, tests use the
 * in-memory one. Swapping persistence never touches the route layer.
 */
export interface ProjectRepo {
  listProjects(): Promise<Project[]>;
  createProject(body: NewProjectBody): Promise<Project>;
  renameProject(pid: string, name: string): Promise<Project | null>;
  deleteProject(pid: string): Promise<boolean>;
  addStage(pid: string, name: string): Promise<Project | null>;
  renameStage(pid: string, from: string, to: string): Promise<Project | null>;
  deleteStage(pid: string, name: string): Promise<Project | null>;
  addTask(pid: string, stageName: string, name: string): Promise<Project | null>;
  deleteTask(pid: string, tid: string): Promise<boolean>;
  /** Patch a task's status/remark/name; recomputes its System_Reminder. Null if missing. */
  patchTask(pid: string, tid: string, patch: TaskPatchBody, today: string): Promise<Task | null>;
  listReminders(): Promise<ReminderRow[]>;
}
