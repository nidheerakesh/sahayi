import { useId } from 'react';
import type { Lesson } from '../../types/content';
import Field from './Field';
import { types } from './model';
import type { Draft } from './model';
import { tx } from './text';

type Props = { d: Draft; set: (p: Partial<Draft>) => void };

const levels: Lesson['level'][] = [1, 2, 3, 4, 5];

export default function MetaForm({ d, set }: Props) {
  const lvId = useId();
  const tyId = useId();
  const tl = (k: 'title' | 'summary', l: 'ml' | 'en', v: string) => set({ [k]: { ...d[k], [l]: v } } as Partial<Draft>);
  return (
    <section className="author-sec">
      <h2>{tx('author.meta.h')}</h2>
      <Field label={tx('author.id')} value={d.id} onChange={(v) => set({ id: v })} testId="id" />
      <div className="author-row">
        <div className="author-field">
          <label htmlFor={lvId}>{tx('author.level')}</label>
          <select id={lvId} value={d.level} onChange={(e) => set({ level: Number(e.target.value) as Lesson['level'] })} data-testid="level">
            {levels.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="author-field">
          <label htmlFor={tyId}>{tx('author.type')}</label>
          <select id={tyId} value={d.type} onChange={(e) => set({ type: e.target.value as Draft['type'] })} data-testid="type">
            {types.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>
      <Field label={tx('author.module')} value={d.module} onChange={(v) => set({ module: v })} testId="module" />
      <Field label={tx('author.order')} value={d.order} onChange={(v) => set({ order: v })} testId="order" num />
      <Field label={tx('author.icon')} value={d.icon} onChange={(v) => set({ icon: v })} testId="icon" />
      <Field label={tx('author.title.ml')} value={d.title.ml} onChange={(v) => tl('title', 'ml', v)} testId="title-ml" />
      <Field label={tx('author.title.en')} value={d.title.en} onChange={(v) => tl('title', 'en', v)} testId="title-en" />
      <Field label={tx('author.summary.ml')} value={d.summary.ml} onChange={(v) => tl('summary', 'ml', v)} testId="summary-ml" area />
      <Field label={tx('author.summary.en')} value={d.summary.en} onChange={(v) => tl('summary', 'en', v)} testId="summary-en" area />
      <Field label={tx('author.requires')} value={d.requires} onChange={(v) => set({ requires: v })} testId="requires" />
    </section>
  );
}
