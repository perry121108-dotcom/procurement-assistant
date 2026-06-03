import { describe, it, expect } from 'vitest';
import { PROJECT_ACCENTS, pickAccent } from '../src/data/palette';

describe('pickAccent', () => {
  it('returns the first colour at index 0', () => {
    expect(pickAccent(0)).toBe(PROJECT_ACCENTS[0]);
  });

  it('cycles through the palette', () => {
    expect(pickAccent(PROJECT_ACCENTS.length)).toBe(PROJECT_ACCENTS[0]);
    expect(pickAccent(PROJECT_ACCENTS.length + 1)).toBe(PROJECT_ACCENTS[1]);
  });

  it('gives distinct colours to the first few projects', () => {
    const first = [0, 1, 2, 3].map(pickAccent);
    expect(new Set(first).size).toBe(4);
  });
});
