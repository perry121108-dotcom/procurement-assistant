import { describe, it, expect } from 'vitest';
import { addDays, diffDays, isValidDate } from '../src/lib/dates';

describe('addDays', () => {
  it('adds within a month', () => {
    expect(addDays('2026-05-30', 3)).toBe('2026-06-02');
  });

  it('rolls across a year boundary', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('subtracts with a negative offset', () => {
    expect(addDays('2026-06-02', -2)).toBe('2026-05-31');
  });
});

describe('diffDays', () => {
  it('is positive when a is later than b', () => {
    expect(diffDays('2026-06-02', '2026-05-30')).toBe(3);
  });

  it('is zero for equal dates', () => {
    expect(diffDays('2026-06-02', '2026-06-02')).toBe(0);
  });

  it('is negative when a is earlier than b', () => {
    expect(diffDays('2026-05-30', '2026-06-02')).toBe(-3);
  });
});

describe('isValidDate', () => {
  it('accepts a real date', () => {
    expect(isValidDate('2026-06-02')).toBe(true);
  });

  it('rejects a non-ISO format', () => {
    expect(isValidDate('2026/06/02')).toBe(false);
  });

  it('rejects an impossible day', () => {
    expect(isValidDate('2026-02-30')).toBe(false);
  });
});
