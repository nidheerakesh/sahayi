import { strHash } from '../../../lib/daily';
import type { SymbolCategory, SymbolEntry } from '../../../types/content';

const byHash = (k: string) => (a: SymbolEntry, b: SymbolEntry) => strHash(k + a.id) - strHash(k + b.id);

export const choicesFor = (s: SymbolEntry, all: SymbolEntry[]): SymbolEntry[] => {
  const rest = all.filter((x) => x.id !== s.id);
  const same = rest.filter((x) => x.category === s.category).sort(byHash(s.id));
  const other = rest.filter((x) => x.category !== s.category).sort(byHash(s.id));
  return [s, ...same.concat(other).slice(0, 2)].sort(byHash(s.id));
};

export const findSet = (cat: SymbolCategory, all: SymbolEntry[]): SymbolEntry[] =>
  all
    .filter((x) => x.category === cat)
    .sort((a, b) => strHash(cat + a.id) - strHash(cat + b.id))
    .slice(0, 3);
