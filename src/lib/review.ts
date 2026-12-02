import type { LessonProgress } from '../store/progress';

export const intervals = [1, 3, 7, 21];

const day = 86400000;

export const nextDue = (lp: LessonProgress): number | undefined => {
  const k = lp.reviews.length;
  if (!lp.done || lp.doneAt === undefined || k >= intervals.length) return undefined;
  return lp.doneAt + intervals[k] * day;
};
