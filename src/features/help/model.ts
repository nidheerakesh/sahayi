import { fill, lookup } from '../../lib/i18n';
import type { LessonProgress } from '../../store/progress';
import type { Lang, Lesson } from '../../types/content';

export const lastLesson = (prog: Record<string, LessonProgress>, all: Lesson[]): Lesson | undefined => {
  const seen = all.filter((l) => (prog[l.id]?.lastOpened ?? 0) > 0);
  if (!seen.length) return undefined;
  const mx = Math.max(...seen.map((l) => prog[l.id].lastOpened ?? 0));
  const top = seen.filter((l) => prog[l.id].lastOpened === mx);
  return top.find((l) => !prog[l.id].done) ?? top[0];
};

export const helpMessage = (langs: Lang[], les?: Lesson): string =>
  langs
    .map((l) => fill(lookup(l, 'help.msg'), { where: les ? les.title[l] : lookup(l, 'help.home') }))
    .join('\n');

export const waUrl = (phone: string, msg: string): string =>
  `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
