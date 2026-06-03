import type { Project, StatusKey } from '../types';
import type { ReminderRow } from '../server/model';
import type { NewProjectInput } from './projects';

// All calls are relative ('/api/...'); the Vite dev server proxies them to the
// Fastify backend on :5181. In production both are served from one origin.

const JSON_HEADERS = { 'Content-Type': 'application/json' };

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API ${res.status} ${url}`);
  return (await res.json()) as T;
}

async function send(url: string, method: string, body?: unknown): Promise<void> {
  const res = await fetch(url, {
    method,
    headers: JSON_HEADERS,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API ${res.status} ${method} ${url}`);
}

export interface AuthUser {
  username: string;
}

export const me = (): Promise<AuthUser> => getJson<AuthUser>('/api/auth/me');
export const login = (username: string, password: string): Promise<void> =>
  send('/api/auth/login', 'POST', { username, password });
export const register = (username: string, password: string): Promise<void> =>
  send('/api/auth/register', 'POST', { username, password });
export const logout = (): Promise<void> => send('/api/auth/logout', 'POST', {});

export const getProjects = (): Promise<Project[]> => getJson<Project[]>('/api/projects');
export const getReminders = (): Promise<ReminderRow[]> => getJson<ReminderRow[]>('/api/reminders');

/** Fetch the server-generated weekly .xlsx and trigger a browser download. */
export async function downloadWeeklyReport(): Promise<void> {
  const res = await fetch('/api/report/weekly');
  if (!res.ok) throw new Error(`API ${res.status} /api/report/weekly`);
  const blob = await res.blob();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = '採購週報_W23_2026-06-07.xlsx';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export const createProject = (input: NewProjectInput): Promise<void> => send('/api/projects', 'POST', input);
export const renameProject = (pid: string, name: string): Promise<void> => send(`/api/projects/${pid}`, 'PATCH', { name });
export const deleteProject = (pid: string): Promise<void> => send(`/api/projects/${pid}`, 'DELETE');

export const addStage = (pid: string): Promise<void> => send(`/api/projects/${pid}/stages`, 'POST', {});
export const renameStage = (pid: string, from: string, to: string): Promise<void> =>
  send(`/api/projects/${pid}/stages`, 'PATCH', { from, to });
export const deleteStage = (pid: string, name: string): Promise<void> =>
  send(`/api/projects/${pid}/stages?name=${encodeURIComponent(name)}`, 'DELETE');

export const addTask = (pid: string, stageName: string): Promise<void> =>
  send(`/api/projects/${pid}/tasks`, 'POST', { stageName });
export const deleteTask = (pid: string, tid: string): Promise<void> => send(`/api/projects/${pid}/tasks/${tid}`, 'DELETE');
export const patchTask = (
  pid: string,
  tid: string,
  patch: { status?: StatusKey; remark?: string; name?: string },
): Promise<void> => send(`/api/projects/${pid}/tasks/${tid}`, 'PATCH', patch);
