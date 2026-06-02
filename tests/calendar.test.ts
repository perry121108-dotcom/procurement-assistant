import { describe, it, expect } from 'vitest';
import { buildMonthCells, isoDateKey } from '../src/lib/calendar';

describe('buildMonthCells', () => {
  it('pads leading blanks to the first weekday (June 2026 starts Monday)', () => {
    const cells = buildMonthCells(2026, 5);
    // June 1, 2026 is a Monday → one leading blank for Sunday.
    expect(cells[0]).toBeNull();
    expect(cells[1]).toBe(1);
  });

  it('produces a grid whose length is a multiple of 7', () => {
    const cells = buildMonthCells(2026, 5);
    expect(cells.length % 7).toBe(0);
  });

  it('contains all 30 days of June', () => {
    const days = buildMonthCells(2026, 5).filter((d): d is number => d !== null);
    expect(days).toHaveLength(30);
    expect(days[29]).toBe(30);
  });

  it('handles February of a leap year (29 days)', () => {
    const days = buildMonthCells(2024, 1).filter((d): d is number => d !== null);
    expect(days).toHaveLength(29);
  });
});

describe('isoDateKey', () => {
  it('zero-pads month and day', () => {
    expect(isoDateKey(2026, 5, 2)).toBe('2026-06-02');
  });

  it('keeps two-digit days intact', () => {
    expect(isoDateKey(2026, 5, 15)).toBe('2026-06-15');
  });
});
