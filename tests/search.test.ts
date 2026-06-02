import { describe, it, expect } from 'vitest';
import { filterBoard } from '../src/lib/search';
import { INITIAL_PROJECTS } from '../src/data/seed';

describe('filterBoard', () => {
  it('returns every project for an empty query', () => {
    expect(filterBoard(INITIAL_PROJECTS, '   ')).toBe(INITIAL_PROJECTS);
  });

  it('keeps a whole project when it matches by tag', () => {
    const out = filterBoard(INITIAL_PROJECTS, '趣氪');
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe('p1');
    expect(out[0].stages).toHaveLength(INITIAL_PROJECTS[0].stages.length);
  });

  it('narrows to only matching tasks when the project itself does not match', () => {
    const out = filterBoard(INITIAL_PROJECTS, 'EMC');
    const tasks = out.flatMap((p) => p.stages.flatMap((s) => s.tasks));
    expect(tasks.length).toBeGreaterThan(0);
    expect(tasks.every((t) => t.name.includes('EMC'))).toBe(true);
  });

  it('matches against remark text and is case-insensitive', () => {
    const out = filterBoard(INITIAL_PROJECTS, '致電');
    expect(out.flatMap((p) => p.stages.flatMap((s) => s.tasks))).toHaveLength(1);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterBoard(INITIAL_PROJECTS, 'zzz-no-match')).toHaveLength(0);
  });
});
