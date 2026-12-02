import type { Drill, Lesson, SymbolEntry } from '../types/content';

const lessonMods = import.meta.glob('../../content/lessons/**/*.json', { eager: true, import: 'default' });
const symbolMods = import.meta.glob('../../content/symbols/*.json', { eager: true, import: 'default' });
const drillMods = import.meta.glob('../../content/drills/*.json', { eager: true, import: 'default' });

export const sortLessons = (a: Lesson, b: Lesson): number =>
  a.level - b.level || a.order - b.order || a.id.localeCompare(b.id);

export const buildLessons = (mods: Record<string, unknown>): Lesson[] =>
  (Object.values(mods) as Lesson[]).slice().sort(sortLessons);

export const buildSymbols = (mods: Record<string, unknown>): SymbolEntry[] =>
  (Object.values(mods) as SymbolEntry[][]).flat();

export const buildDrills = (mods: Record<string, unknown>): Drill[] =>
  (Object.values(mods) as Drill[]).slice().sort((a, b) => a.id.localeCompare(b.id));

export const lessons: Lesson[] = buildLessons(lessonMods);
export const symbols: SymbolEntry[] = buildSymbols(symbolMods);
export const drills: Drill[] = buildDrills(drillMods);

export const lessonById = (id: string): Lesson | undefined => lessons.find((l) => l.id === id);
export const lessonsByLevel = (level: number): Lesson[] => lessons.filter((l) => l.level === level);
export const symbolById = (id: string): SymbolEntry | undefined => symbols.find((s) => s.id === id);
export const drillById = (id: string): Drill | undefined => drills.find((d) => d.id === id);
