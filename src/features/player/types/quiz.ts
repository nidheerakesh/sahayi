import type { SymbolEntry, T } from '../../../types/content';

export type Option = { text: T; correct: boolean };

const hash = (s: string): number => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};

const pickOthers = (target: SymbolEntry, pool: SymbolEntry[]): SymbolEntry[] => {
  const seen = new Set([target.meaning.en]);
  return pool
    .filter((x) => x.id !== target.id)
    .map((x) => ({ x, k: hash(target.id + x.id) }))
    .sort((a, b) => a.k - b.k || (a.x.id < b.x.id ? -1 : 1))
    .map((p) => p.x)
    .filter((x) => {
      if (seen.has(x.meaning.en)) return false;
      seen.add(x.meaning.en);
      return true;
    })
    .slice(0, 2);
};

export const options = (target: SymbolEntry, pool: SymbolEntry[]): Option[] => {
  const rest = pickOthers(target, pool).map((x) => ({ text: x.meaning, correct: false }));
  const at = hash(target.id) % (rest.length + 1);
  return [...rest.slice(0, at), { text: target.meaning, correct: true }, ...rest.slice(at)];
};
