import type { StatusKey } from '../types';

/** A System_Reminder row as returned by the API (PDF §三.3). */
export interface ReminderRow {
  reminderId: string;
  taskId: string;
  triggerDate: string;
  reminderContent: string;
  isCompleted: boolean;
}

export interface NewProjectBody {
  name: string;
  tag?: string;
  code?: string;
}

export interface TaskPatchBody {
  status?: StatusKey;
  remark?: string;
  name?: string;
}
