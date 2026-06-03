import { describe, it, expect, vi, afterEach } from 'vitest';
import * as api from '../src/lib/apiClient';

interface FetchCall {
  0: string;
  1?: { method?: string; body?: string };
}

function mockFetch(payload: unknown = {}) {
  const fn = vi.fn(async () => ({ ok: true, status: 200, json: async () => payload }));
  vi.stubGlobal('fetch', fn);
  return fn as unknown as { mock: { calls: FetchCall[] } };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('apiClient', () => {
  it('getProjects GETs /api/projects', async () => {
    const f = mockFetch([]);
    await api.getProjects();
    expect(f.mock.calls[0][0]).toBe('/api/projects');
  });

  it('patchTask PATCHes the task with a JSON body', async () => {
    const f = mockFetch({});
    await api.patchTask('p1', 't1', { status: 'done' });
    expect(f.mock.calls[0][0]).toBe('/api/projects/p1/tasks/t1');
    expect(f.mock.calls[0][1]?.method).toBe('PATCH');
    expect(JSON.parse(f.mock.calls[0][1]?.body ?? '{}')).toEqual({ status: 'done' });
  });

  it('addTask POSTs the stage name', async () => {
    const f = mockFetch({});
    await api.addTask('p1', '認證樣機提供認證');
    expect(f.mock.calls[0][0]).toBe('/api/projects/p1/tasks');
    expect(JSON.parse(f.mock.calls[0][1]?.body ?? '{}')).toEqual({ stageName: '認證樣機提供認證' });
  });

  it('deleteStage URL-encodes the stage name in the query', async () => {
    const f = mockFetch({});
    await api.deleteStage('p1', '色彩計畫 & 行銷');
    expect(f.mock.calls[0][0]).toContain('name=' + encodeURIComponent('色彩計畫 & 行銷'));
  });

  it('createProject POSTs the input', async () => {
    const f = mockFetch({});
    await api.createProject({ name: 'X', tag: 'T', code: 'C' });
    expect(f.mock.calls[0][1]?.method).toBe('POST');
  });

  it('throws on a non-OK response', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) })));
    await expect(api.getProjects()).rejects.toThrow();
  });
});
