import { describe, it, expect } from 'vitest';
import { makeProject, setTaskCompletionDate, setTaskLeadTime, setTaskRemark, setTaskStatus } from '../src/lib/projects';
import { INITIAL_PROJECTS } from '../src/data/seed';

const TODAY = '2026-06-02';
const datedId = INITIAL_PROJECTS[0].stages[0].tasks[0].id; // received, has completionDate
const undatedId = INITIAL_PROJECTS[0].stages[0].tasks[1].id; // active, no completionDate

describe('setTaskStatus', () => {
  it('updates the targeted task status', () => {
    const next = setTaskStatus(INITIAL_PROJECTS, 'p1', datedId, 'done', TODAY);
    expect(next[0].stages[0].tasks[0].status).toBe('done');
  });

  it('stamps completionDate=today when completing an undated task', () => {
    const next = setTaskStatus(INITIAL_PROJECTS, 'p1', undatedId, 'done', TODAY);
    expect(next[0].stages[0].tasks[1].completionDate).toBe(TODAY);
  });

  it('does not overwrite an existing completionDate', () => {
    const next = setTaskStatus(INITIAL_PROJECTS, 'p1', datedId, 'done', TODAY);
    expect(next[0].stages[0].tasks[0].completionDate).toBe('2026-05-28');
  });

  it('does not mutate the original projects array', () => {
    setTaskStatus(INITIAL_PROJECTS, 'p1', datedId, 'followup', TODAY);
    expect(INITIAL_PROJECTS[0].stages[0].tasks[0].status).toBe('received');
  });

  it('leaves other projects untouched by identity', () => {
    const next = setTaskStatus(INITIAL_PROJECTS, 'p1', datedId, 'done', TODAY);
    expect(next[1]).toBe(INITIAL_PROJECTS[1]);
  });
});

describe('remark / completion date / lead time setters', () => {
  it('updates the targeted task remark', () => {
    const next = setTaskRemark(INITIAL_PROJECTS, 'p1', datedId, '新備註');
    expect(next[0].stages[0].tasks[0].remark).toBe('新備註');
  });

  it('sets a completion date explicitly', () => {
    const next = setTaskCompletionDate(INITIAL_PROJECTS, 'p1', undatedId, '2026-06-01');
    expect(next[0].stages[0].tasks[1].completionDate).toBe('2026-06-01');
  });

  it('clamps negative lead time to zero', () => {
    const next = setTaskLeadTime(INITIAL_PROJECTS, 'p1', undatedId, -5);
    expect(next[0].stages[0].tasks[1].leadTimeDays).toBe(0);
  });
});

describe('makeProject', () => {
  it('seeds a new project with the standard stage template', () => {
    const p = makeProject({ name: '測試案', tag: 'T', code: 'T-1' });
    expect(p.name).toBe('測試案');
    expect(p.stages).toHaveLength(2);
    expect(p.stages[0].tasks.length).toBeGreaterThan(0);
  });

  it('uses the supplied accent colour', () => {
    expect(makeProject({ name: 'x', tag: 'y', code: 'z' }, '#7c3aed').accent).toBe('#7c3aed');
  });
});
