import type { ElementType } from 'react';
import { activeLangs, fillFor, lookup, varsFor } from '../lib/i18n';
import type { Vars } from '../lib/i18n';
import { useStore } from '../store';
import type { T } from '../types/content';

type Props = {
  k?: string;
  text?: T;
  vars?: Vars;
  as?: ElementType;
  className?: string;
};

export default function LangText({ k, text, vars, as: C = 'span', className }: Props) {
  const st = useStore((s) => s.settings);
  const langs = activeLangs(st.lang);
  return (
    <C className={className}>
      {langs.map((l) => {
        const raw = text ? text[l] : k ? lookup(l, k) : '';
        return (
          <span key={l} lang={l} className={langs.length > 1 ? 'lt both' : 'lt'}>
            {fillFor(raw, varsFor(l, st, vars))}
          </span>
        );
      })}
    </C>
  );
}
