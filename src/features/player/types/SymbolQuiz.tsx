import { useEffect, useState } from 'react';
import Dots from '../../../components/Dots';
import Icon from '../../../components/Icon';
import LangText from '../../../components/LangText';
import Screen from '../../../components/Screen';
import { useT } from '../../../lib/i18n';
import { useStore } from '../../../store';
import type { Lesson, SymbolEntry } from '../../../types/content';
import { Btn, Finished, clamp } from './shared';
import { options } from './quiz';

type Props = { lesson: Lesson; items: SymbolEntry[]; pool: SymbolEntry[] };

export default function SymbolQuiz({ lesson, items, pool }: Props) {
  const t = useT();
  const id = lesson.id;
  const stored = useStore((s) => s.progress.lessons[id]);
  const openLesson = useStore((s) => s.openLesson);
  const setStep = useStore((s) => s.setStep);
  const completeLesson = useStore((s) => s.completeLesson);
  const last = items.length - 1;
  const [i, setI] = useState(() => clamp(stored?.step ?? 0, last));
  const [picked, setPicked] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    openLesson(id);
  }, [id, openLesson]);

  const go = (n: number) => {
    const k = clamp(n, last);
    setI(k);
    setPicked(null);
    setStep(id, k);
  };

  const finish = () => {
    completeLesson(id, (stored?.stars ?? 0) + 1);
    setFinished(true);
  };

  const again = () => {
    setFinished(false);
    go(0);
  };

  if (finished) return <Finished lesson={lesson} onAgain={again} />;

  const sym = items[i];
  const opts = options(sym, pool);
  const right = picked !== null && opts[picked].correct;

  return (
    <Screen title={lesson.title}>
      <div className="player-progress">
        <Dots n={items.length} i={i} />
      </div>

      <div className="player-sym">
        <Icon name={sym.icon} size={120} label={t.text(sym.name)} />
      </div>

      <LangText as="h2" k="player.quiz.ask" />

      <div className="player-choices">
        {opts.map((o, k) => (
          <button
            key={k}
            type="button"
            className="big secondary"
            data-testid={`choice-${k}`}
            onClick={() => setPicked(k)}
          >
            <LangText className="big-t" text={o.text} />
          </button>
        ))}
      </div>

      {picked !== null ? (
        <p role="status" className={right ? 'player-fb ok' : 'player-fb'} data-testid="feedback">
          <Icon name={right ? 'check_circle' : 'info'} />
          <LangText k={right ? 'player.quiz.right' : 'player.quiz.retry'} />
        </p>
      ) : null}

      <div className="player-row">
        {i > 0 ? <Btn k="player.prev" icon="arrow_back" testId="prev" onClick={() => go(i - 1)} /> : null}
        {right && i < last ? (
          <Btn k="player.next" icon="arrow_forward" variant="primary" testId="next" onClick={() => go(i + 1)} />
        ) : null}
        {right && i === last ? (
          <Btn k="player.finish" icon="check_circle" variant="primary" testId="done" onClick={finish} />
        ) : null}
      </div>
    </Screen>
  );
}
