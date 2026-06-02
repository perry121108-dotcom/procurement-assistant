import type { PersistedState } from '../types';

export const STORAGE_KEY = 'procurement-assistant/v1';
export const STATE_VERSION = 1;
const DEFAULT_REMINDER_LEAD_DAYS = 2;

export interface Store {
  load(): PersistedState | null;
  save(state: PersistedState): void;
  clear(): void;
}

export function serialize(state: PersistedState): string {
  return JSON.stringify(state);
}

/** Tolerant parse: bad JSON / wrong version / missing fields → null or defaulted. */
export function deserialize(raw: string): PersistedState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.version !== STATE_VERSION || !Array.isArray(parsed.projects)) return null;
    const lead = typeof parsed.reminderLeadDays === 'number' ? parsed.reminderLeadDays : DEFAULT_REMINDER_LEAD_DAYS;
    const params = Array.isArray(parsed.leadTimeParams) ? parsed.leadTimeParams : undefined;
    return { version: STATE_VERSION, projects: parsed.projects, reminderLeadDays: lead, leadTimeParams: params };
  } catch {
    return null;
  }
}

export function createLocalStorageStore(key: string = STORAGE_KEY): Store {
  return {
    load() {
      const raw = globalThis.localStorage?.getItem(key);
      return raw ? deserialize(raw) : null;
    },
    save(state) {
      globalThis.localStorage?.setItem(key, serialize(state));
    },
    clear() {
      globalThis.localStorage?.removeItem(key);
    },
  };
}
