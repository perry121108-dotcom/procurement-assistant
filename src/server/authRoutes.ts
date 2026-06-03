import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { hashPassword, verifyPassword } from './auth';
import type { UserRepo } from './userRepo';

const COOKIE = 'pa_session';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

interface Credentials {
  username?: string;
  password?: string;
}

function setSession(reply: FastifyReply, userId: string): void {
  reply.setCookie(COOKIE, userId, { signed: true, httpOnly: true, sameSite: 'lax', path: '/', maxAge: MAX_AGE });
}

export function sessionUserId(req: FastifyRequest): string | null {
  const raw = req.cookies?.[COOKIE];
  if (!raw) return null;
  const r = req.unsignCookie(raw);
  return r.valid && r.value ? r.value : null;
}

async function registerHandler(users: UserRepo, req: FastifyRequest, reply: FastifyReply) {
  const b = (req.body ?? {}) as Credentials;
  const username = b.username?.trim();
  if (!username || !b.password || b.password.length < 6) {
    reply.code(400);
    return { error: '需要帳號與至少 6 碼密碼' };
  }
  if (await users.findByUsername(username)) {
    reply.code(409);
    return { error: '帳號已存在' };
  }
  const user = await users.create(username, hashPassword(b.password));
  setSession(reply, user.id);
  return { username: user.username };
}

async function loginHandler(users: UserRepo, req: FastifyRequest, reply: FastifyReply) {
  const b = (req.body ?? {}) as Credentials;
  const user = b.username ? await users.findByUsername(b.username.trim()) : null;
  if (!user || !verifyPassword(b.password ?? '', user.passwordHash)) {
    reply.code(401);
    return { error: '帳號或密碼錯誤' };
  }
  setSession(reply, user.id);
  return { username: user.username };
}

async function meHandler(users: UserRepo, req: FastifyRequest, reply: FastifyReply) {
  const uid = sessionUserId(req);
  const user = uid ? await users.findById(uid) : null;
  if (!user) {
    reply.code(401);
    return { error: 'unauthorized' };
  }
  return { username: user.username };
}

export function registerAuthRoutes(app: FastifyInstance, users: UserRepo): void {
  app.post('/api/auth/register', async (req, reply) => registerHandler(users, req, reply));
  app.post('/api/auth/login', async (req, reply) => loginHandler(users, req, reply));
  app.post('/api/auth/logout', async (_req, reply) => {
    reply.clearCookie(COOKIE, { path: '/' });
    return { ok: true };
  });
  app.get('/api/auth/me', async (req, reply) => meHandler(users, req, reply));
}

/** Guard every /api route except auth + health; 401 when no valid session. */
export function requireAuth(app: FastifyInstance): void {
  app.addHook('preHandler', async (req, reply) => {
    const url = req.url;
    if (!url.startsWith('/api')) return;
    if (url.startsWith('/api/auth') || url.startsWith('/api/health')) return;
    if (!sessionUserId(req)) reply.code(401).send({ error: 'unauthorized' });
  });
}
