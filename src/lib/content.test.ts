import { describe, expect, it } from 'vitest';
import { buildLessons, lessonById, lessons, symbolById, symbols } from './content';
import type { Lesson } from '../types/content';

const mk = (id: string, level: number, order: number) => ({ id, level, order }) as Lesson;

describe('content index', () => {
  it('loads the first lesson and a symbol', () => {
    expect(lessonById('l1-phone-buttons')?.level).toBe(1);
    expect(symbolById('wifi')?.category).toBe('status');
    expect(lessons.length).toBeGreaterThan(0);
    expect(symbols.length).toBeGreaterThan(0);
  });

  it('sorts by level, order, then id', () => {
    const r = buildLessons({ a: mk('b', 2, 1), b: mk('d', 1, 2), c: mk('c', 1, 1), d: mk('a', 1, 1) });
    expect(r.map((l) => l.id)).toEqual(['a', 'c', 'd', 'b']);
  });
});
