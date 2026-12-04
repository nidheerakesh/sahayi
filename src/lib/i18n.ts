import ml from '../../content/strings/ml.json';
import en from '../../content/strings/en.json';
import { useStore } from '../store';
import type { Settings } from '../store';
import type { Lang, T } from '../types/content';

export const strings: Record<Lang, Record<string, string>> = { ml, en };

export type Vars = Record<string, string | number>;

export const activeLangs = (lang: Settings['lang']): Lang[] => (lang === 'both' ? ['ml', 'en'] : [lang]);

export const fill = (s: string, v: Vars): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));

export const bare = (s: string): string =>
  s
    .replace(/(^|[.!?]\s+)\{address\},\s*(\S)/gu, (_, a: string, c: string) => a + c.toUpperCase())
    .replace(/,?\s*\{address\}/g, '');

export const fillFor = (s: string, v: Vars): string => fill(v.address === '' ? bare(s) : s, v);

export const lookup = (l: Lang, k: string): string => strings[l][k] ?? strings.en[k] ?? k;

export const varsFor = (_l: Lang, st: Settings, v: Vars = {}): Vars => ({
  address: st.address || st.name,
  name: st.name,
  ...v,
});

export const tr = (x: T, l: Lang, st: Settings, v?: Vars): string => fillFor(x[l], varsFor(l, st, v));

export const join = (parts: string[]): string => parts.join(' / ');

export type Tr = {
  (key: string, v?: Vars): string;
  text: (x: T, v?: Vars) => string;
  langs: Lang[];
  lang: Settings['lang'];
};

export const useT = (): Tr => {
  const st = useStore((s) => s.settings);
  const langs = activeLangs(st.lang);
  const t = ((key: string, v?: Vars) => join(langs.map((l) => fillFor(lookup(l, key), varsFor(l, st, v))))) as Tr;
  t.text = (x, v) => join(langs.map((l) => tr(x, l, st, v)));
  t.langs = langs;
  t.lang = st.lang;
  return t;
};
