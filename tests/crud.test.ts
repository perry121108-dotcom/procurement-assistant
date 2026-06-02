import { describe, it, expect } from 'vitest';
import {
  addStage,
  addTask,
  deleteProject,
  deleteStage,
  deleteTask,
  renameProject,
  renameStage,
  renameTask,
} from '../src/lib/projects';
import { INITIAL_PROJECTS } from '../src/data/seed';

const tid = INITIAL_PROJECTS[0].stages[0].tasks[0].id;

describe('task CRUD', () => {
  it('renames a task', () => {
    const out = renameTask(INITIAL_PROJECTS, 'p1', tid, '改名後');
    expect(out[0].stages[0].tasks[0].name).toBe('改名後');
  });

  it('deletes a task', () => {
    const before = INITIAL_PROJECTS[0].stages[0].tasks.length;
    const out = deleteTask(INITIAL_PROJECTS, 'p1', tid);
    expect(out[0].stages[0].tasks).toHaveLength(before - 1);
    expect(out[0].stages[0].tasks.find((t) => t.id === tid)).toBeUndefined();
  });

  it('adds a task to a stage with a fresh id', () => {
    const before = INITIAL_PROJECTS[0].stages[0].tasks.length;
    const out = addTask(INITIAL_PROJECTS, 'p1', 0);
    const tasks = out[0].stages[0].tasks;
    expect(tasks).toHaveLength(before + 1);
    expect(tasks[tasks.length - 1].status).toBe('notstarted');
  });

  it('does not mutate the original on delete', () => {
    deleteTask(INITIAL_PROJECTS, 'p1', tid);
    expect(INITIAL_PROJECTS[0].stages[0].tasks.find((t) => t.id === tid)).toBeDefined();
  });
});

describe('stage & project CRUD', () => {
  it('renames a stage by index', () => {
    const out = renameStage(INITIAL_PROJECTS, 'p1', 0, '新階段名');
    expect(out[0].stages[0].name).toBe('新階段名');
  });

  it('deletes a stage by index', () => {
    const before = INITIAL_PROJECTS[0].stages.length;
    const out = deleteStage(INITIAL_PROJECTS, 'p1', 0);
    expect(out[0].stages).toHaveLength(before - 1);
  });

  it('appends a stage seeded with one task', () => {
    const before = INITIAL_PROJECTS[0].stages.length;
    const out = addStage(INITIAL_PROJECTS, 'p1');
    expect(out[0].stages).toHaveLength(before + 1);
    expect(out[0].stages[before].tasks).toHaveLength(1);
  });

  it('renames a project', () => {
    expect(renameProject(INITIAL_PROJECTS, 'p1', 'X')[0].name).toBe('X');
  });

  it('deletes a project', () => {
    const out = deleteProject(INITIAL_PROJECTS, 'p1');
    expect(out.find((p) => p.id === 'p1')).toBeUndefined();
    expect(out).toHaveLength(INITIAL_PROJECTS.length - 1);
  });
});
