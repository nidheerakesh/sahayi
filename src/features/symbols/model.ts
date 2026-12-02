import type { SymbolCategory, SymbolEntry } from '../../types/content';

export const cats: { id: SymbolCategory; icon: string }[] = [
  { id: 'status', icon: 'signal_cellular_alt' },
  { id: 'navigation', icon: 'near_me' },
  { id: 'buttons', icon: 'touch_app' },
  { id: 'messaging', icon: 'chat' },
  { id: 'payments', icon: 'payments' },
  { id: 'warnings', icon: 'warning' },
];

export const isCat = (c: string | null): c is SymbolCategory => cats.some((x) => x.id === c);

export const filterSymbols = (items: SymbolEntry[], q: string): SymbolEntry[] => {
  const k = q.trim().toLowerCase();
  if (!k) return items;
  return items.filter((s) =>
    [s.name.ml, s.name.en, s.meaning.ml, s.meaning.en].some((x) => x.toLowerCase().includes(k)),
  );
};

const shots = import.meta.glob('../../../content/screens/*', { eager: true, query: '?url', import: 'default' }) as Record<
  string,
  string
>;

export const shotUrl = (p?: string): string | undefined => {
  if (!p) return undefined;
  const k = Object.keys(shots).find((x) => x.endsWith(`/content/${p}`));
  return k ? shots[k] : undefined;
};
