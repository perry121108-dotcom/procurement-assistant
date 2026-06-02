import { describe, it, expect, beforeAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/server/app';
import { createMemoryRepo } from '../src/server/repo.memory';
import type { Project } from '../src/types';

const seed: Project[] = [
  {
    id: 'p1',
    name: 'P1',
    tag: 'T',
    owner: 'o',
    code: 'C',
    accent: '#000',
    stages: [{ name: 'S', tasks: [{ id: 't1', name: 'EMC', status: 'active', remark: '', leadTimeDays: 3 }] }],
  },
];

let app: FastifyInstance;

beforeAll(async () => {
  app = await buildApp(createMemoryRepo(seed));
});

describe('GET /api/projects', () => {
  it('returns the seeded board', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/projects' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toHaveLength(1);
  });
});

describe('POST /api/projects', () => {
  it('creates a project from the body', async () => {
    const res = await app.inject({ method: 'POST', url: '/api/projects', payload: { name: '新專案' } });
    expect(res.statusCode).toBe(200);
    expect(res.json().name).toBe('新專案');
  });

  it('rejects a missing name with 400', async () => {
    const res = await app.inject({ method: 'POST', url: '/api/projects', payload: {} });
    expect(res.statusCode).toBe(400);
  });
});

describe('PATCH /api/projects/:pid/tasks/:tid', () => {
  it('updates a remark', async () => {
    const res = await app.inject({ method: 'PATCH', url: '/api/projects/p1/tasks/t1', payload: { remark: '已聯絡廠商' } });
    expect(res.statusCode).toBe(200);
    expect(res.json().remark).toBe('已聯絡廠商');
  });

  it('completing a dated task creates a System_Reminder', async () => {
    await app.inject({ method: 'PATCH', url: '/api/projects/p1/tasks/t1', payload: { status: 'done' } });
    const res = await app.inject({ method: 'GET', url: '/api/reminders' });
    expect(res.json().length).toBeGreaterThanOrEqual(1);
    expect(res.json()[0].reminderContent).toContain('EMC');
  });

  it('returns 404 for an unknown task', async () => {
    const res = await app.inject({ method: 'PATCH', url: '/api/projects/p1/tasks/zzz', payload: { remark: 'x' } });
    expect(res.statusCode).toBe(404);
  });
});
