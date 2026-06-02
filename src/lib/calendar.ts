// Pure month-grid math + milestone registry for the Unified Calendar view.

export interface CalEvent {
  t: string;
  c: string;
  tag: string;
}

export const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'] as const;

/**
 * Build a 7-column month grid. Leading blanks pad to the first weekday and
 * trailing blanks complete the final week, so `cells.length` is a multiple
 * of 7. `month` is 0-indexed (June = 5), matching `Date`.
 */
export function buildMonthCells(year: number, month: number): Array<number | null> {
  const startDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/** ISO `YYYY-MM-DD` key for a day in the given (0-indexed) month. */
export function isoDateKey(year: number, month: number, day: number): string {
  const mm = String(month + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export const CALENDAR_EVENTS: Record<string, CalEvent[]> = {
  '2026-06-02': [
    { t: '廠商資料配齊', c: '#2563eb', tag: '趣氪' },
    { t: 'EMC 樣機送件', c: '#2563eb', tag: '趣氪' },
  ],
  '2026-06-04': [{ t: '微波爐規格簽核', c: '#7c3aed', tag: '聲寶' }],
  '2026-06-05': [{ t: 'EMC 測試結果預計', c: '#f43f5e', tag: '趣氪' }],
  '2026-06-07': [{ t: '初審功能測試完成', c: '#f59e0b', tag: '趣氪' }],
  '2026-06-10': [{ t: '認證樣機交期', c: '#7c3aed', tag: '聲寶' }],
  '2026-06-15': [{ t: '色彩計畫啟動', c: '#2563eb', tag: '趣氪' }],
};
