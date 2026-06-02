import type { StatusKey, StatusMeta, Tone, ToneColors } from '../types';

// Status registry. key -> { label, tone } where tone maps to a color set.
export const STATUS: Record<StatusKey, StatusMeta> = {
  received: { label: '已收到', tone: 'emerald' },
  done: { label: '已完成', tone: 'emerald' },
  active: { label: '執行中', tone: 'amber' },
  followup: { label: '待追蹤', tone: 'rose' },
  notstarted: { label: '未開始', tone: 'slate' },
};

// Order shown in the status dropdown.
export const STATUS_ORDER: StatusKey[] = [
  'notstarted',
  'active',
  'received',
  'done',
  'followup',
];

// Tone color sets for status pills (filled, soft).
export const TONE: Record<Tone, ToneColors> = {
  emerald: { dot: '#10b981', text: '#047857', bg: '#ecfdf5', ring: '#a7f3d0' },
  amber: { dot: '#f59e0b', text: '#b45309', bg: '#fffbeb', ring: '#fde68a' },
  rose: { dot: '#f43f5e', text: '#be123c', bg: '#fff1f2', ring: '#fecdd3' },
  slate: { dot: '#94a3b8', text: '#475569', bg: '#f8fafc', ring: '#e2e8f0' },
};

export function statusLabel(key: StatusKey): string {
  return (STATUS[key] ?? STATUS.notstarted).label;
}
