import type { Project, Stats } from '../types';

/** Counters for a single project across all its stages/tasks. */
export function projectStats(p: Project): Stats {
  let total = 0;
  let done = 0;
  let active = 0;
  let follow = 0;
  for (const stage of p.stages) {
    for (const task of stage.tasks) {
      total += 1;
      if (task.status === 'done' || task.status === 'received') done += 1;
      else if (task.status === 'active') active += 1;
      else if (task.status === 'followup') follow += 1;
    }
  }
  const pct = total ? Math.round((done / total) * 100) : 0;
  return { total, done, active, follow, pct };
}

/** Cross-project roll-up used by the dashboard stat cards. */
export function aggregateStats(projects: Project[]): Stats {
  let total = 0;
  let done = 0;
  let active = 0;
  let follow = 0;
  for (const p of projects) {
    const s = projectStats(p);
    total += s.total;
    done += s.done;
    active += s.active;
    follow += s.follow;
  }
  const pct = total ? Math.round((done / total) * 100) : 0;
  return { total, done, active, follow, pct };
}
