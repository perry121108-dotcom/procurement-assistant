// Date-only ('YYYY-MM-DD') helpers. No timezone/clock dependence in business
// logic — arithmetic is done on UTC epoch-days. `today()` is the single
// sanctioned place that reads the system clock; callers inject it elsewhere.

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function toEpochDay(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

function fromEpochDay(epoch: number): string {
  const d = new Date(epoch * 86_400_000);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

export function addDays(date: string, n: number): string {
  return fromEpochDay(toEpochDay(date) + n);
}

/** a - b in whole days (a later than b → positive). */
export function diffDays(a: string, b: string): number {
  return toEpochDay(a) - toEpochDay(b);
}

export function isValidDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  return fromEpochDay(toEpochDay(s)) === s;
}
