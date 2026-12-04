import { symbols } from './content';
import type { SymbolEntry } from '../types/content';

export const strHash = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

export const dayKey = (d: Date): string => {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const k = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${k}`;
};

export const dailySymbol = (d: Date): SymbolEntry => symbols[strHash(dayKey(d)) % symbols.length];
