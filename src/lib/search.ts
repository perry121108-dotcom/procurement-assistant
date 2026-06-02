import type { Project, Stage } from '../types';

function filterStage(s: Stage, q: string): Stage | null {
  const tasks = s.tasks.filter((t) => `${t.name} ${t.remark}`.toLowerCase().includes(q));
  return tasks.length ? { ...s, tasks } : null;
}

function filterProject(p: Project, q: string): Project | null {
  if (`${p.name} ${p.tag} ${p.code}`.toLowerCase().includes(q)) return p;
  const stages = p.stages.map((s) => filterStage(s, q)).filter((s): s is Stage => s !== null);
  return stages.length ? { ...p, stages } : null;
}

/**
 * Immutably narrow the board to rows matching `query`. A project that matches
 * by name/tag/code is kept whole; otherwise only its matching tasks survive.
 * Empty query returns the input unchanged.
 */
export function filterBoard(projects: Project[], query: string): Project[] {
  const q = query.trim().toLowerCase();
  if (!q) return projects;
  return projects.map((p) => filterProject(p, q)).filter((p): p is Project => p !== null);
}
