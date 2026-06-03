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

describe('GET /api/report/weekly', () => {
  it('streams a real .xlsx workbook from the board', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/report/weekly' });
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('spreadsheetml');
    expect(res.rawPayload.length).toBeGreaterThan(0);
    // xlsx is a zip — first two bytes are 'PK'.
    expect(res.rawPayload.subarray(0, 2).toString('latin1')).toBe('PK');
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

  it('renames a task via name patch', async () => {
    const res = await app.inject({ method: 'PATCH', url: '/api/projects/p1/tasks/t1', payload: { name: 'EMC 改名' } });
    expect(res.json().name).toBe('EMC 改名');
  });
});

describe('CRUD parity endpoints', () => {
  it('renames a project', async () => {
    const res = await app.inject({ method: 'PATCH', url: '/api/projects/p1', payload: { name: 'P1 改名' } });
    expect(res.statusCode).toBe(200);
    expect(res.json().name).toBe('P1 改名');
  });

  it('adds a stage then a task into it', async () => {
    const add = await app.inject({ method: 'POST', url: '/api/projects/p1/stages', payload: { name: '新階段X' } });
    expect(add.statusCode).toBe(200);
    const proj = add.json();
    expect(proj.stages.some((s: { name: string }) => s.name === '新階段X')).toBe(true);
    const addTask = await app.inject({ method: 'POST', url: '/api/projects/p1/tasks', payload: { stageName: '新階段X', name: '任務Y' } });
    const stage = addTask.json().stages.find((s: { name: string }) => s.name === '新階段X');
    expect(stage.tasks.some((t: { name: string }) => t.name === '任務Y')).toBe(true);
  });

  it('deletes a stage', async () => {
    const res = await app.inject({ method: 'DELETE', url: '/api/projects/p1/stages?name=' + encodeURIComponent('新階段X') });
    expect(res.statusCode).toBe(200);
    expect(res.json().stages.some((s: { name: string }) => s.name === '新階段X')).toBe(false);
  });

  it('deletes a project (404 thereafter)', async () => {
    const del = await app.inject({ method: 'DELETE', url: '/api/projects/p1' });
    expect(del.statusCode).toBe(200);
    const again = await app.inject({ method: 'DELETE', url: '/api/projects/p1' });
    expect(again.statusCode).toBe(404);
  });
});
