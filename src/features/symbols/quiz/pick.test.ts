import { describe, expect, it } from 'vitest';
import { symbols } from '../../../lib/content';
import { choicesFor, findSet } from './pick';

describe('choicesFor', () => {
  it('returns the right answer plus two others from the same category', () => {
    const s = symbols.find((x) => x.category === 'navigation')!;
    const opts = choicesFor(s, symbols);
    expect(opts).toHaveLength(3);
    expect(opts.map((o) => o.id)).toContain(s.id);
    expect(opts.filter((o) => o.id !== s.id).every((o) => o.category === s.category)).toBe(true);
  });

  it('is the same every time for the same symbol', () => {
    const s = symbols[10];
    expect(choicesFor(s, symbols).map((o) => o.id)).toEqual(choicesFor(s, symbols).map((o) => o.id));
  });

  it('never offers the same symbol twice', () => {
    for (const s of symbols) {
      const ids = choicesFor(s, symbols).map((o) => o.id);
      expect(new Set(ids).size).toBe(3);
    }
  });
});

describe('findSet', () => {
  it('lists three symbols of the category', () => {
    const set = findSet('warnings', symbols);
    expect(set).toHaveLength(3);
    expect(set.every((s) => s.category === 'warnings')).toBe(true);
  });

  it('is the same every time', () => {
    expect(findSet('status', symbols).map((s) => s.id)).toEqual(findSet('status', symbols).map((s) => s.id));
  });
});
