import { useState } from 'react';
import Icon from '../../../components/Icon';
import LangText from '../../../components/LangText';
import Screen from '../../../components/Screen';
import { symbols } from '../../../lib/content';
import type { SymbolEntry } from '../../../types/content';
import { isCat } from '../model';
import { choicesFor } from './pick';
import './quiz.css';

type QProps = { s: SymbolEntry; onNext: () => void };

function Question({ s, onNext }: QProps) {
  const opts = choicesFor(s, symbols);
  const [won, setWon] = useState(false);
  const [miss, setMiss] = useState<string[]>([]);

  const pick = (id: string) => {
    if (id === s.id) setWon(true);
    else setMiss((m) => [...m, id]);
  };

  return (
    <>
      <div className="quiz-big">
        <Icon name={s.icon} size={120} />
      </div>
      <LangText as="h2" k="symbols.quiz.ask" />

      <div className="quiz-opts">
        {opts.map((o) => {
          const ok = won && o.id === s.id;
          const bad = miss.includes(o.id);
          return (
            <button
              key={o.id}
              type="button"
              className={`quiz-ch${ok ? ' ok' : bad ? ' bad' : ''}`}
              data-testid={`choice-${o.id}`}
              disabled={won || bad}
              onClick={() => pick(o.id)}
            >
              <Icon name={ok ? 'check_circle' : bad ? 'cancel' : 'radio_button_unchecked'} size={32} />
              <LangText as="span" text={o.meaning} className="quiz-ch-t" />
            </button>
          );
        })}
      </div>

      {won || miss.length ? (
        <p role="status" data-testid="quiz-status" className={`quiz-res ${won ? 'ok' : 'bad'}`}>
          <Icon name={won ? 'check_circle' : 'refresh'} size={36} />
          <LangText k={won ? 'symbols.quiz.correct' : 'symbols.quiz.retry'} />
        </p>
      ) : null}

      {won ? (
        <button type="button" className="big primary" data-testid="next" onClick={onNext}>
          <Icon name="arrow_forward" />
          <span className="big-t">
            <LangText k="symbols.quiz.next" />
          </span>
        </button>
      ) : null}
    </>
  );
}

type Props = { cat: string | null };

export default function Play({ cat }: Props) {
  const pool = isCat(cat) ? symbols.filter((s) => s.category === cat) : symbols;
  const [i, setI] = useState(0);
  const s = pool[i];

  return (
    <Screen titleKey="symbols.quiz.title">
      {s ? (
        <>
          <LangText as="p" k="symbols.quiz.count" vars={{ n: i + 1, total: pool.length }} className="quiz-count" />
          <Question key={s.id} s={s} onNext={() => setI(i + 1)} />
        </>
      ) : (
        <>
          <LangText as="p" k="symbols.quiz.end" />
          <button type="button" className="big primary" data-testid="again" onClick={() => setI(0)}>
            <Icon name="replay" />
            <span className="big-t">
              <LangText k="symbols.quiz.again" />
            </span>
          </button>
        </>
      )}
    </Screen>
  );
}
