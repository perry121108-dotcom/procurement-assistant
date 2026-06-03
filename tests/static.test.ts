import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/server/app';
import { registerStatic } from '../src/server/static';
import { createMemoryRepo } from '../src/server/repo.memory';

let app: FastifyInstance;
let dir: string;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'pa-static-'));
  writeFileSync(join(dir, 'index.html'), '<!doctype html><title>SPA_SHELL</title>');
  app = await buildApp(createMemoryRepo([]));
  await registerStatic(app, dir);
});

afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe('single-origin static serving', () => {
  it('serves the SPA shell at the root', async () => {
    const res = await app.inject({ method: 'GET', url: '/' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('SPA_SHELL');
  });

  it('falls back to the SPA shell for unknown non-api routes', async () => {
    const res = await app.inject({ method: 'GET', url: '/some/client/route' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('SPA_SHELL');
  });

  it('still returns JSON 404 for unknown api routes', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/does-not-exist' });
    expect(res.statusCode).toBe(404);
    expect(res.headers['content-type']).toContain('application/json');
  });

  it('still serves the API', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/health' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
  });
});
