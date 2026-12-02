import Icon from '../../../components/Icon';
import LangText from '../../../components/LangText';
import Screen from '../../../components/Screen';
import { symbols } from '../../../lib/content';
import { useProgress, useStore } from '../../../store';
import type { SymbolCategory } from '../../../types/content';
import { findSet } from './pick';
import './quiz.css';

type Props = { cat: SymbolCategory };

export default function Find({ cat }: Props) {
  const key = `find-${cat}`;
  const done = useProgress().challenges[key]?.done ?? false;
  const setChallenge = useStore((s) => s.setChallenge);
  const items = findSet(cat, symbols);

  return (
    <Screen titleKey="symbols.find.title">
      <LangText as="h2" k={`symbols.cat.${cat}`} />
      <LangText as="p" k="symbols.find.ask" />
      <ul className="find-list">
        {items.map((s) => (
          <li key={s.id} className="find-item" data-testid={`find-${s.id}`}>
            <Icon name={s.icon} size={48} />
            <LangText as="span" text={s.name} />
          </li>
        ))}
      </ul>
      {done ? (
        <p role="status" data-testid="find-done" className="quiz-res ok">
          <Icon name="check_circle" size={36} />
          <LangText k="symbols.find.done" />
        </p>
      ) : null}
      <button type="button" className="big primary" data-testid="done" onClick={() => setChallenge(key, { done: true })}>
        <Icon name="check" />
        <span className="big-t">
          <LangText k="symbols.find.done_btn" />
        </span>
      </button>
    </Screen>
  );
}
