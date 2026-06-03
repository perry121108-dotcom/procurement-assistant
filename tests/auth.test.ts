import { describe, it, expect, beforeAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { hashPassword, verifyPassword } from '../src/server/auth';
import { buildApp } from '../src/server/app';
import { createMemoryRepo } from '../src/server/repo.memory';
import { createMemoryUserRepo } from '../src/server/userRepo';

describe('password hashing', () => {
  const stored = hashPassword('s3cret-pw');

  it('verifies the correct password', () => {
    expect(verifyPassword('s3cret-pw', stored)).toBe(true);
  });

  it('rejects a wrong password', () => {
    expect(verifyPassword('wrong', stored)).toBe(false);
  });

  it('produces a salted salt:hash form (no plaintext)', () => {
    expect(stored).toMatch(/^[0-9a-f]+:[0-9a-f]+$/);
    expect(stored).not.toContain('s3cret-pw');
  });

  it('rejects a malformed stored value', () => {
    expect(verifyPassword('x', 'garbage')).toBe(false);
  });
});

describe('auth-gated API', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp(createMemoryRepo([]), {
      auth: { users: createMemoryUserRepo(), cookieSecret: 'test-secret' },
    });
  });

  it('blocks board access without a session', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/projects' });
    expect(res.statusCode).toBe(401);
  });

  it('registers and then allows access with the session cookie', async () => {
    const reg = await app.inject({ method: 'POST', url: '/api/auth/register', payload: { username: 'alice', password: 'pw123456' } });
    expect(reg.statusCode).toBe(200);
    const cookie = reg.cookies.find((c) => c.name === 'pa_session');
    expect(cookie?.value).toBeTruthy();

    const ok = await app.inject({ method: 'GET', url: '/api/projects', cookies: { pa_session: cookie?.value ?? '' } });
    expect(ok.statusCode).toBe(200);
  });

  it('rejects a duplicate username', async () => {
    await app.inject({ method: 'POST', url: '/api/auth/register', payload: { username: 'bob', password: 'pw123456' } });
    const dup = await app.inject({ method: 'POST', url: '/api/auth/register', payload: { username: 'bob', password: 'pw123456' } });
    expect(dup.statusCode).toBe(409);
  });

  it('rejects login with a wrong password', async () => {
    const res = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { username: 'alice', password: 'nope' } });
    expect(res.statusCode).toBe(401);
  });

  it('health stays public', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/health' });
    expect(res.statusCode).toBe(200);
  });
});
