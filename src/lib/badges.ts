import type { Lesson } from '../types/content';
import type { LessonProgress } from '../store/progress';
import { isLessonDone } from './unlock';

export type Badge = {
  id: string;
  level: number;
  module: string;
  done: boolean;
  count: number;
  total: number;
};

export const moduleBadges = (lessons: Lesson[], progress: Record<string, LessonProgress>): Badge[] => {
  const m = new Map<string, Badge>();
  for (const l of lessons) {
    const k = `${l.level}|${l.module}`;
    const b = m.get(k) ?? { id: `l${l.level}-${l.module}`, level: l.level, module: l.module, done: false, count: 0, total: 0 };
    b.total++;
    if (isLessonDone(progress, l.id)) b.count++;
    m.set(k, b);
  }
  return [...m.values()].map((b) => ({ ...b, done: b.count === b.total }));
};
