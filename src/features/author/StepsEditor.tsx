import Icon from '../../components/Icon';
import Field from './Field';
import ImageEditor from './ImageEditor';
import { count, moveItem, newStep, tooLong } from './model';
import type { StepDraft } from './model';
import { tx } from './text';

type Props = { id: string; steps: StepDraft[]; setSteps: (s: StepDraft[]) => void };

function Counted({ label, value, onChange, testId }: { label: string; value: string; onChange: (v: string) => void; testId: string }) {
  const bad = tooLong(value);
  const extra = (
    <p className={bad ? 'author-count bad' : 'author-count'} data-testid={`${testId}-count`}>
      {tx('author.count', { n: count(value) })}
      {bad ? ` ${tx('author.tooLong')}` : ''}
    </p>
  );
  return <Field label={label} value={value} onChange={onChange} testId={testId} area extra={extra} />;
}

export default function StepsEditor({ id, steps, setSteps }: Props) {
  const upd = (i: number, p: Partial<StepDraft>) => setSteps(steps.map((s, j) => (j === i ? { ...s, ...p } : s)));
  const rm = (i: number) => setSteps(steps.filter((_, j) => j !== i));
  const mv = (i: number, d: -1 | 1) => setSteps(moveItem(steps, i, d));
  const last = steps.length - 1;
  return (
    <section className="author-sec" data-testid="steps">
      <h2>{tx('author.steps.h')}</h2>
      {steps.map((s, i) => (
        <div className="author-step" key={s.k} data-testid="step">
          <h3>{tx('author.step.n', { n: i + 1 })}</h3>
          <Counted label={tx('author.step.text.ml')} value={s.text.ml} onChange={(v) => upd(i, { text: { ...s.text, ml: v } })} testId={`step${i + 1}-ml`} />
          <Counted label={tx('author.step.text.en')} value={s.text.en} onChange={(v) => upd(i, { text: { ...s.text, en: v } })} testId={`step${i + 1}-en`} />
          <Field label={tx('author.step.why.ml')} value={s.why.ml} onChange={(v) => upd(i, { why: { ...s.why, ml: v } })} testId={`step${i + 1}-why-ml`} area />
          <Field label={tx('author.step.why.en')} value={s.why.en} onChange={(v) => upd(i, { why: { ...s.why, en: v } })} testId={`step${i + 1}-why-en`} area />
          <div className="author-tools">
            <button type="button" className="author-btn" disabled={i === 0} onClick={() => mv(i, -1)} data-testid="step-up">
              <Icon name="arrow_upward" />
              {tx('author.step.up')}
            </button>
            <button type="button" className="author-btn" disabled={i === last} onClick={() => mv(i, 1)} data-testid="step-down">
              <Icon name="arrow_downward" />
              {tx('author.step.down')}
            </button>
            <button type="button" className="author-btn" onClick={() => rm(i)} data-testid="step-remove">
              <Icon name="delete" />
              {tx('author.step.remove')}
            </button>
          </div>
          <ImageEditor id={id} n={i + 1} s={s} onChange={(p) => upd(i, p)} />
        </div>
      ))}
      <button type="button" className="author-btn primary" onClick={() => setSteps([...steps, newStep()])} data-testid="step-add">
        <Icon name="add" />
        {tx('author.steps.add')}
      </button>
    </section>
  );
}
