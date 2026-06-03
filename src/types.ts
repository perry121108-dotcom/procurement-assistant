// ---- Procurement Assistant: domain types ----

/** The five tracking states a task can be in. */
export type StatusKey = 'received' | 'done' | 'active' | 'followup' | 'notstarted';

/** Color family a status pill renders in. */
export type Tone = 'emerald' | 'amber' | 'rose' | 'slate';

export interface StatusMeta {
  label: string;
  tone: Tone;
}

export interface ToneColors {
  dot: string;
  text: string;
  bg: string;
  ring: string;
}

export interface Task {
  id: string;
  name: string;
  status: StatusKey;
  remark: string;
  /** Date the task was completed/sent (YYYY-MM-DD); drives reminder triggers. */
  completionDate?: string;
  /** Buffer days after completion before a follow-up reminder fires. */
  leadTimeDays?: number;
}

export interface Stage {
  name: string;
  tasks: Task[];
}

export interface Project {
  id: string;
  name: string;
  tag: string;
  owner: string;
  code: string;
  accent: string;
  stages: Stage[];
}

/** Aggregated per-project (or cross-project) counters. */
export interface Stats {
  total: number;
  done: number;
  active: number;
  follow: number;
  pct: number;
}

export type ViewKey = 'dashboard' | 'calendar' | 'config';

export type ReminderClass = 'overdue' | 'dueSoon' | 'upcoming';

export interface Reminder {
  taskId: string;
  projectId: string;
  projectName: string;
  tag: string;
  stageName: string;
  taskName: string;
  remark: string;
  completionDate: string;
  leadTimeDays: number;
  triggerDate: string;
  /** triggerDate − today, in whole days (negative = overdue). */
  daysUntil: number;
  klass: ReminderClass;
}

export type FocusReason = 'overdue' | 'dueSoon' | 'followup';

export interface FocusEntry {
  taskId: string;
  projectId: string;
  projectName: string;
  tag: string;
  stageName: string;
  taskName: string;
  remark: string;
  reason: FocusReason;
  daysUntil: number | null;
}

export interface LeadTimeParam {
  id: string;
  label: string;
  sub: string;
  days: number;
}

/** Locally persisted UI preferences (board data lives on the server). */
export interface PersistedState {
  version: number;
  reminderLeadDays: number;
  leadTimeParams?: LeadTimeParam[];
}
