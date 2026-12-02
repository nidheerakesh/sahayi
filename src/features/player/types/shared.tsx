import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../../components/Icon';
import LangText from '../../../components/LangText';
import Screen from '../../../components/Screen';
import type { Lesson } from '../../../types/content';
import './types.css';

export const clamp = (n: number, last: number): number => Math.max(0, Math.min(n, last));

type BtnProps = {
  k: string;
  icon: string;
  variant?: 'primary' | 'secondary';
  testId: string;
  onClick: () => void;
};

export function Btn({ k, icon, variant = 'secondary', testId, onClick }: BtnProps) {
  return (
    <button type="button" className={`big ${variant}`} data-testid={testId} onClick={onClick}>
      <Icon name={icon} />
      <LangText className="big-t" k={k} />
    </button>
  );
}

export function HomeLink() {
  return (
    <Link to="/" className="big primary" data-testid="home">
      <Icon name="home" />
      <LangText className="big-t" k="nav.home" />
    </Link>
  );
}

type FinishedProps = { lesson: Lesson; onAgain?: () => void; children?: ReactNode };

export function Finished({ lesson, onAgain, children }: FinishedProps) {
  return (
    <Screen title={lesson.title}>
      <LangText as="h2" k="player.finishedTitle" />
      <LangText as="p" k="player.finishedText" />
      {children}
      <div className="player-row">
        {onAgain ? <Btn k="player.again" icon="replay" testId="again" onClick={onAgain} /> : null}
        <HomeLink />
      </div>
    </Screen>
  );
}
