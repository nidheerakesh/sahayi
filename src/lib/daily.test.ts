import { describe, expect, it } from 'vitest';
import { dailySymbol, dayKey, strHash } from './daily';
import { symbols } from './content';

describe('dayKey', () => {
  it('uses the local calendar date with zero padding', () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(dayKey(new Date(2026, 11, 31, 0, 0))).toBe('2026-12-31');
  });
});

describe('dailySymbol', () => {
  it('returns the same symbol for any time on the same local day', () => {
    const a = dailySymbol(new Date(2026, 4, 10, 0, 1));
    const b = dailySymbol(new Date(2026, 4, 10, 23, 58));
    expect(a.id).toBe(b.id);
  });

  it('is stable when called again for the same date', () => {
    const d = new Date(2026, 6, 14, 9, 30);
    expect(dailySymbol(d)).toBe(dailySymbol(new Date(2026, 6, 14, 9, 30)));
  });

  it('always returns a symbol from the picture dictionary', () => {
    const ids = new Set(symbols.map((s) => s.id));
    for (let day = 1; day <= 60; day++) {
      expect(ids.has(dailySymbol(new Date(2026, 0, day)).id)).toBe(true);
    }
  });

  it('changes from day to day', () => {
    const ids = new Set<string>();
    for (let day = 1; day <= 60; day++) ids.add(dailySymbol(new Date(2026, 2, day)).id);
    expect(ids.size).toBeGreaterThan(20);
  });
});

describe('strHash', () => {
  it('is the FNV-1a offset basis for the empty string', () => {
    expect(strHash('')).toBe(2166136261);
  });

  it('gives the same value for the same text', () => {
    expect(strHash('2026-01-05')).toBe(strHash('2026-01-05'));
    expect(strHash('2026-01-05')).not.toBe(strHash('2026-01-06'));
  });
});
