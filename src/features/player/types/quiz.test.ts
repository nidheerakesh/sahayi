import { describe, expect, it } from 'vitest';
import type { SymbolEntry } from '../../../types/content';
import { options } from './quiz';

const sym = (id: string, en: string): SymbolEntry => ({
  id,
  category: 'status',
  icon: 'wifi',
  name: { ml: id, en: id },
  meaning: { ml: `${en} ml`, en },
  where: { ml: '', en: '' },
  todo: { ml: '', en: '' },
});

const pool = [sym('a', 'Alpha'), sym('b', 'Bravo'), sym('c', 'Charlie'), sym('d', 'Delta')];

describe('options', () => {
  it('gives three choices with exactly one correct, the symbol own meaning', () => {
    const o = options(pool[0], pool);
    expect(o).toHaveLength(3);
    expect(o.filter((x) => x.correct)).toEqual([{ text: pool[0].meaning, correct: true }]);
  });

  it('uses meanings of other symbols as wrong choices', () => {
    const wrong = options(pool[1], pool)
      .filter((x) => !x.correct)
      .map((x) => x.text.en);
    expect(wrong).toHaveLength(2);
    wrong.forEach((w) => expect(['Alpha', 'Charlie', 'Delta']).toContain(w));
  });

  it('is deterministic and ignores pool order', () => {
    const a = options(pool[2], pool);
    const b = options(pool[2], [...pool].reverse());
    expect(b).toEqual(a);
    expect(options(pool[2], pool)).toEqual(a);
  });

  it('places the correct choice at different positions for different symbols', () => {
    const at = pool.map((s) => options(s, pool).findIndex((x) => x.correct));
    expect(new Set(at).size).toBeGreaterThan(1);
  });

  it('never repeats a meaning and works with a small pool', () => {
    const dup = [sym('a', 'Same'), sym('b', 'Same'), sym('c', 'Other')];
    const o = options(dup[0], dup);
    expect(o.map((x) => x.text.en).sort()).toEqual(['Other', 'Same']);
    expect(options(pool[0], [pool[0]])).toEqual([{ text: pool[0].meaning, correct: true }]);
  });
});
