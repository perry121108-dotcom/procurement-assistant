import Fastify, { type FastifyInstance, type FastifyReply, type FastifyRequest } from 'fastify';
import cors from '@fastify/cors';
import type { StatusKey } from '../types';
import { today as systemToday } from '../lib/dates';
import type { NewProjectBody } from './model';
import type { ProjectRepo } from './repo';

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

function registerRoutes(app: FastifyInstance, repo: ProjectRepo): void {
  app.get('/api/health', async () => ({ ok: true }));
  app.get('/api/projects', async () => repo.listProjects());
  app.post('/api/projects', async (req, reply) => createProjectHandler(repo, req.body, reply));
  app.patch('/api/projects/:pid/tasks/:tid', async (req, reply) => patchTaskHandler(repo, req, reply));
  app.get('/api/reminders', async () => repo.listReminders());
}

/** Build a Fastify instance bound to the given repository (test seam). */
export async function buildApp(repo: ProjectRepo): Promise<FastifyInstance> {
  const app = Fastify({ logger: false });
  await app.register(cors, { origin: true });
  registerRoutes(app, repo);
  return app;
}
