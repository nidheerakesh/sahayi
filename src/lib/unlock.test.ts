import { describe, expect, it } from 'vitest';
import { isLessonDone, isLessonUnlocked, isLevelComplete, isLevelUnlocked, nextLesson } from './unlock';
import type { Lesson } from '../types/content';
import type { LessonProgress } from '../store/progress';

const mk = (id: string, level: number, requires?: string[]) => ({ id, level, requires }) as Lesson;

const done = (...ids: string[]): Record<string, LessonProgress> =>
  Object.fromEntries(
    ids.map((id) => [id, { opened: 1, done: true, stars: 1, step: 0, reviews: [] } as LessonProgress]),
  );

const L1 = [mk('a', 1), mk('b', 1)];
const L2 = [mk('c', 2), mk('d', 2)];

describe('isLessonDone', () => {
  it('is false for missing or not-done entries', () => {
    expect(isLessonDone({}, 'a')).toBe(false);
    expect(isLessonDone({ a: { opened: 1, done: false, stars: 0, step: 2, reviews: [] } }, 'a')).toBe(false);
  });

  it('is true only when done is true', () => {
    expect(isLessonDone(done('a'), 'a')).toBe(true);
    expect(isLessonDone(done('a'), 'b')).toBe(false);
  });

  it('ignores inherited object keys', () => {
    expect(isLessonDone({}, 'constructor')).toBe(false);
    expect(isLessonDone({}, 'toString')).toBe(false);
  });
});

describe('first level open', () => {
  it('level 1 is unlocked with no progress', () => {
    expect(isLevelUnlocked(L1.concat(L2), {}, 1)).toBe(true);
  });

  it('level 1 lessons are unlocked with no progress', () => {
    expect(isLessonUnlocked(L1, {}, L1[0])).toBe(true);
    expect(isLessonUnlocked(L1, {}, L1[1])).toBe(true);
  });

  it('level 2 is locked with no progress', () => {
    expect(isLevelUnlocked(L1.concat(L2), {}, 2)).toBe(false);
    expect(isLessonUnlocked(L1.concat(L2), {}, L2[0])).toBe(false);
  });

  it('level 1 is unlocked even when there are no lessons at all', () => {
    expect(isLevelUnlocked([], {}, 1)).toBe(true);
  });
});

describe('level completion', () => {
  const all = L1.concat(L2);

  it('level 2 stays locked while one level 1 lesson is not done', () => {
    expect(isLevelComplete(all, done('a'), 1)).toBe(false);
    expect(isLevelUnlocked(all, done('a'), 2)).toBe(false);
  });

  it('level 2 unlocks once every level 1 lesson is done', () => {
    expect(isLevelComplete(all, done('a', 'b'), 1)).toBe(true);
    expect(isLevelUnlocked(all, done('a', 'b'), 2)).toBe(true);
    expect(isLessonUnlocked(all, done('a', 'b'), L2[0])).toBe(true);
  });

  it('completion of level 2 does not depend on level 2 lessons being unlocked', () => {
    expect(isLevelComplete(all, done('c', 'd'), 2)).toBe(true);
    expect(isLevelComplete(all, done('c'), 2)).toBe(false);
  });

  it('a level with zero lessons counts as complete', () => {
    expect(isLevelComplete(L1, {}, 2)).toBe(true);
  });

  it('a level with zero lessons does not let a later level skip an incomplete level', () => {
    expect(isLevelUnlocked(L1, {}, 3)).toBe(false);
    expect(isLevelUnlocked(L1, done('a', 'b'), 3)).toBe(true);
  });

  it('an empty level 2 lets level 3 open once level 1 is complete', () => {
    const lv3 = [mk('e', 3)];
    expect(isLevelUnlocked(L1.concat(lv3), {}, 3)).toBe(false);
    expect(isLevelUnlocked(L1.concat(lv3), done('a', 'b'), 3)).toBe(true);
    expect(isLessonUnlocked(L1.concat(lv3), done('a', 'b'), lv3[0])).toBe(true);
  });

  it('a level that is not yet unlocked stays locked when its own lessons are done', () => {
    expect(isLevelUnlocked(L1.concat(L2), done('c', 'd'), 2)).toBe(false);
  });
});

describe('requires chain', () => {
  const chain = [mk('a', 1), mk('b', 1, ['a']), mk('c', 1, ['b'])];

  it('a lesson with an undone requirement is locked', () => {
    expect(isLessonUnlocked(chain, {}, chain[1])).toBe(false);
    expect(isLessonUnlocked(chain, {}, chain[2])).toBe(false);
  });

  it('a lesson opens when its requirement is done', () => {
    expect(isLessonUnlocked(chain, done('a'), chain[1])).toBe(true);
    expect(isLessonUnlocked(chain, done('a'), chain[2])).toBe(false);
  });

  it('the whole chain opens step by step', () => {
    expect(isLessonUnlocked(chain, done('a', 'b'), chain[2])).toBe(true);
  });

  it('a lesson with several requirements needs all of them', () => {
    const multi = [mk('x', 1), mk('y', 1), mk('z', 1, ['x', 'y'])];
    expect(isLessonUnlocked(multi, done('x'), multi[2])).toBe(false);
    expect(isLessonUnlocked(multi, done('x', 'y'), multi[2])).toBe(true);
  });

  it('a lesson with an empty requires list is unlocked when its level is', () => {
    expect(isLessonUnlocked(chain, {}, mk('q', 1, []))).toBe(true);
  });

  it('a requirement does not unlock a lesson whose level is still locked', () => {
    const lv2 = [mk('p', 1), mk('r', 2, ['p'])];
    expect(isLessonUnlocked(lv2, done('p'), lv2[1])).toBe(true);
    const lv2b = [mk('p', 1), mk('q', 1), mk('r', 2, ['p'])];
    expect(isLessonUnlocked(lv2b, done('p'), lv2b[2])).toBe(false);
  });
});

describe('missing requires id', () => {
  it('a requirement that matches no lesson keeps the lesson locked', () => {
    const lessons = [mk('a', 1), mk('b', 1, ['ghost'])];
    expect(isLessonUnlocked(lessons, done('a'), lessons[1])).toBe(false);
  });

  it('a missing requirement stays locked even when every real lesson is done', () => {
    const lessons = [mk('a', 1), mk('b', 1, ['ghost'])];
    expect(isLessonUnlocked(lessons, done('a', 'b'), lessons[1])).toBe(false);
  });

  it('a missing requirement does not stop the level from completing', () => {
    const lessons = [mk('a', 1), mk('b', 1, ['ghost'])];
    expect(isLevelComplete(lessons, done('a', 'b'), 1)).toBe(true);
  });
});

describe('nextLesson', () => {
  it('returns the first unlocked lesson that is not done', () => {
    expect(nextLesson(L1.concat(L2), {})?.id).toBe('a');
    expect(nextLesson(L1.concat(L2), done('a'))?.id).toBe('b');
  });

  it('skips locked lessons', () => {
    const lessons = [mk('a', 1), mk('b', 1, ['a']), mk('c', 1)];
    expect(nextLesson(lessons, done('a'))?.id).toBe('b');
    expect(nextLesson(lessons, done('a', 'b'))?.id).toBe('c');
  });

  it('moves to level 2 once level 1 is complete', () => {
    expect(nextLesson(L1.concat(L2), done('a', 'b'))?.id).toBe('c');
  });

  it('returns undefined when every lesson is done', () => {
    expect(nextLesson(L1.concat(L2), done('a', 'b', 'c', 'd'))).toBeUndefined();
  });

  it('returns undefined when there are no lessons', () => {
    expect(nextLesson([], {})).toBeUndefined();
  });

  it('returns undefined when the only open lessons are blocked by a missing requirement', () => {
    expect(nextLesson([mk('a', 1, ['ghost'])], {})).toBeUndefined();
  });

  it('does not return a replayed lesson that is already done', () => {
    expect(nextLesson(L1, done('a'))?.id).toBe('b');
  });
});
