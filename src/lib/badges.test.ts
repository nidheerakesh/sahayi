import { describe, expect, it } from 'vitest';
import { moduleBadges } from './badges';
import type { Lesson } from '../types/content';
import type { LessonProgress } from '../store/progress';

const mk = (id: string, level: number, module: string) => ({ id, level, module }) as Lesson;

const done = (...ids: string[]): Record<string, LessonProgress> =>
  Object.fromEntries(ids.map((id) => [id, { opened: 1, done: true, stars: 1, step: 0, reviews: [] } as LessonProgress]));

const L = [mk('a', 1, 'basics'), mk('b', 1, 'basics'), mk('c', 1, 'whatsapp'), mk('d', 2, 'whatsapp')];

describe('moduleBadges', () => {
  it('returns no badges for no lessons', () => {
    expect(moduleBadges([], {})).toEqual([]);
  });

  it('makes one badge per level and module pair, in lesson order', () => {
    const b = moduleBadges(L, {});
    expect(b.map((x) => x.id)).toEqual(['l1-basics', 'l1-whatsapp', 'l2-whatsapp']);
  });

  it('keeps the same module name in different levels apart', () => {
    const b = moduleBadges([mk('x', 1, 'pay'), mk('y', 3, 'pay')], {});
    expect(b.map((x) => [x.level, x.module])).toEqual([
      [1, 'pay'],
      [3, 'pay'],
    ]);
  });

  it('is not earned while any lesson of the module is not done', () => {
    const b = moduleBadges(L, done('a'));
    expect(b[0]).toEqual({ id: 'l1-basics', level: 1, module: 'basics', done: false, count: 1, total: 2 });
  });

  it('is earned when every lesson of the module is done', () => {
    const b = moduleBadges(L, done('a', 'b'));
    expect(b[0]).toEqual({ id: 'l1-basics', level: 1, module: 'basics', done: true, count: 2, total: 2 });
    expect(b[1].done).toBe(false);
  });

  it('does not count an entry that is not marked done', () => {
    const p = { a: { opened: 1, done: false, stars: 0, step: 2, reviews: [] } as LessonProgress };
    expect(moduleBadges(L, p)[0]).toMatchObject({ done: false, count: 0, total: 2 });
  });

  it('ignores progress for lessons that do not exist', () => {
    expect(moduleBadges(L, done('zzz'))[0]).toMatchObject({ done: false, count: 0 });
  });
});
