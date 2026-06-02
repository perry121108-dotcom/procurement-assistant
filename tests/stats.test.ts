import { describe, it, expect } from 'vitest';
import { aggregateStats, projectStats } from '../src/lib/stats';
import { INITIAL_PROJECTS } from '../src/data/seed';
import type { Project } from '../src/types';

const empty: Project = {
  id: 'pe',
  name: '空專案',
  tag: 'X',
  owner: 'x',
  code: 'E-0',
  accent: '#000',
  stages: [],
};

const [p1, p2] = INITIAL_PROJECTS;

describe('projectStats', () => {
  it('counts the seeded P1 board correctly', () => {
    const s = projectStats(p1);
    expect(s.total).toBe(17);
    expect(s.done).toBe(2);
    expect(s.active).toBe(1);
    expect(s.follow).toBe(1);
    expect(s.pct).toBe(12);
  });

  it('counts the seeded P2 board correctly', () => {
    const s = projectStats(p2);
    expect(s.total).toBe(4);
    expect(s.done).toBe(1);
    expect(s.active).toBe(1);
    expect(s.follow).toBe(1);
  });

  it('treats both received and done as completed', () => {
    expect(projectStats(p2).done).toBe(1);
  });

  it('returns zero pct for an empty project', () => {
    const s = projectStats(empty);
    expect(s.total).toBe(0);
    expect(s.pct).toBe(0);
  });
});

describe('aggregateStats', () => {
  it('sums counters across all projects', () => {
    const s = aggregateStats(INITIAL_PROJECTS);
    expect(s.total).toBe(21);
    expect(s.done).toBe(3);
    expect(s.active).toBe(2);
    expect(s.follow).toBe(2);
  });

  it('computes a whole-portfolio completion percentage', () => {
    expect(aggregateStats(INITIAL_PROJECTS).pct).toBe(14);
  });

  it('is zero-safe with no projects', () => {
    const s = aggregateStats([]);
    expect(s.total).toBe(0);
    expect(s.pct).toBe(0);
  });
});
