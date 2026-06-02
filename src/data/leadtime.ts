import type { LeadTimeParam } from '../types';

export const DEFAULT_REMINDER_LEAD_DAYS = 2;

/** Standard lead-time durations per stage type (days). */
export const DEFAULT_LEAD_PARAMS: LeadTimeParam[] = [
  { id: 'review', label: '內部初審作業', sub: 'Internal review', days: 3 },
  { id: 'emc', label: 'EMC 認證測試', sub: 'EMC certification', days: 14 },
  { id: 'safety', label: '安規認證測試', sub: 'Safety certification', days: 21 },
  { id: 'cdf', label: 'CDF 清單彙整', sub: 'CDF compilation', days: 5 },
  { id: 'color', label: '色彩計畫確認', sub: 'Color plan', days: 10 },
  { id: 'pkg', label: '外包裝設計', sub: 'Packaging design', days: 12 },
  { id: 'channel', label: '通路規劃確認', sub: 'Channel planning', days: 7 },
];

export const REMIND_OPTIONS = [1, 2, 3, 5];
