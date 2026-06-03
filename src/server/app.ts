import Fastify, { type FastifyInstance, type FastifyReply, type FastifyRequest } from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import type { StatusKey } from '../types';
import { today as systemToday } from '../lib/dates';
import type { NewProjectBody } from './model';
import type { ProjectRepo } from './repo';
import type { UserRepo } from './userRepo';
import { registerAuthRoutes, requireAuth } from './authRoutes';
import { buildReportBuffer } from './report';

export interface AuthConfig {
  users: UserRepo;
  cookieSecret: string;
}

export interface BuildAppOptions {
  auth?: AuthConfig;
}

async function createProjectHandler(repo: ProjectRepo, body: unknown, reply: FastifyReply) {
  const b = (body ?? {}) as Partial<NewProjectBody>;
  if (typeof b.name !== 'string' || !b.name.trim()) {
    reply.code(400);
    return { error: 'name is required' };
  }
  return repo.createProject({ name: b.name.trim(), tag: b.tag, code: b.code });
}

async function patchTaskHandler(repo: ProjectRepo, req: FastifyRequest, reply: FastifyReply) {
  const { pid, tid } = req.params as { pid: string; tid: string };
  const patch = (req.body ?? {}) as { status?: StatusKey; remark?: string };
  const task = await repo.patchTask(pid, tid, patch, systemToday());
  if (!task) {
    reply.code(404);
    return { error: 'task not found' };
  }
  return task;
}

async function okOr404(reply: FastifyReply, value: unknown) {
  if (value === null || value === false) {
    reply.code(404);
    return { error: 'not found' };
  }
  return value;
}

function pidOf(req: FastifyRequest): string {
  return (req.params as { pid: string }).pid;
}

function registerProjectRoutes(app: FastifyInstance, repo: ProjectRepo): void {
  app.get('/api/projects', async () => repo.listProjects());
  app.post('/api/projects', async (req, reply) => createProjectHandler(repo, req.body, reply));
  app.patch('/api/projects/:pid', async (req, reply) => {
    const name = ((req.body ?? {}) as { name?: string }).name ?? '';
    return okOr404(reply, await repo.renameProject(pidOf(req), name));
  });
  app.delete('/api/projects/:pid', async (req, reply) => okOr404(reply, await repo.deleteProject(pidOf(req))));
}

function registerStageRoutes(app: FastifyInstance, repo: ProjectRepo): void {
  app.post('/api/projects/:pid/stages', async (req, reply) => {
    const name = ((req.body ?? {}) as { name?: string }).name ?? '新階段';
    return okOr404(reply, await repo.addStage(pidOf(req), name));
  });
  app.patch('/api/projects/:pid/stages', async (req, reply) => {
    const b = (req.body ?? {}) as { from?: string; to?: string };
    return okOr404(reply, await repo.renameStage(pidOf(req), b.from ?? '', b.to ?? ''));
  });
  app.delete('/api/projects/:pid/stages', async (req, reply) => {
    const name = (req.query as { name?: string }).name ?? '';
    return okOr404(reply, await repo.deleteStage(pidOf(req), name));
  });
}

function registerTaskRoutes(app: FastifyInstance, repo: ProjectRepo): void {
  app.post('/api/projects/:pid/tasks', async (req, reply) => {
    const b = (req.body ?? {}) as { stageName?: string; name?: string };
    return okOr404(reply, await repo.addTask(pidOf(req), b.stageName ?? '', b.name ?? '新任務'));
  });
  app.patch('/api/projects/:pid/tasks/:tid', async (req, reply) => patchTaskHandler(repo, req, reply));
  app.delete('/api/projects/:pid/tasks/:tid', async (req, reply) => {
    const { tid } = req.params as { pid: string; tid: string };
    return okOr404(reply, await repo.deleteTask(pidOf(req), tid));
  });
}

async function weeklyReportHandler(repo: ProjectRepo, reply: FastifyReply) {
  const buf = await buildReportBuffer(repo);
  reply.header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  reply.header('Content-Disposition', 'attachment; filename="weekly-report.xlsx"');
  return buf;
}

function registerRoutes(app: FastifyInstance, repo: ProjectRepo): void {
  app.get('/api/health', async () => ({ ok: true }));
  app.get('/api/reminders', async () => repo.listReminders());
  app.get('/api/report/weekly', async (_req, reply) => weeklyReportHandler(repo, reply));
  registerProjectRoutes(app, repo);
  registerStageRoutes(app, repo);
  registerTaskRoutes(app, repo);
}

/** Build a Fastify instance bound to the given repository (test seam). When
 *  `opts.auth` is supplied, cookie-session auth is registered and /api routes
 *  (except /api/auth, /api/health) require a valid session. */
export async function buildApp(repo: ProjectRepo, opts: BuildAppOptions = {}): Promise<FastifyInstance> {
  const app = Fastify({ logger: false });
  await app.register(cors, { origin: true, credentials: true });
  if (opts.auth) {
    await app.register(cookie, { secret: opts.auth.cookieSecret });
    registerAuthRoutes(app, opts.auth.users);
    requireAuth(app);
  }
  registerRoutes(app, repo);
  return app;
}
