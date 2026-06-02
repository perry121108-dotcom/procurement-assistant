import { describe, it, expect } from 'vitest';
import { deserialize, serialize, STATE_VERSION } from '../src/lib/store';
import type { PersistedState } from '../src/types';
import { INITIAL_PROJECTS } from '../src/data/seed';

const state: PersistedState = {
  version: STATE_VERSION,
  projects: INITIAL_PROJECTS,
  reminderLeadDays: 2,
  leadTimeParams: [{ id: 'emc', label: 'EMC', sub: 'EMC', days: 14 }],
};

describe('serialize / deserialize', () => {
  it('round-trips a persisted state', () => {
    const back = deserialize(serialize(state));
    expect(back?.projects).toHaveLength(2);
    expect(back?.reminderLeadDays).toBe(2);
  });

  it('round-trips lead-time params', () => {
    const back = deserialize(serialize(state));
    expect(back?.leadTimeParams).toHaveLength(1);
    expect(back?.leadTimeParams?.[0].days).toBe(14);
  });

  it('returns null on malformed JSON', () => {
    expect(deserialize('{not json')).toBeNull();
  });

  it('returns null on a version mismatch', () => {
    expect(deserialize(JSON.stringify({ version: 999, projects: [], reminderLeadDays: 2 }))).toBeNull();
  });

  it('defaults reminderLeadDays when the field is missing', () => {
    const back = deserialize(JSON.stringify({ version: STATE_VERSION, projects: [] }));
    expect(back?.reminderLeadDays).toBe(2);
  });
});
