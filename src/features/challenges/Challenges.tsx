import BigButton from '../../components/BigButton';
import Icon from '../../components/Icon';
import LangText from '../../components/LangText';
import Screen from '../../components/Screen';
import { moduleBadges } from '../../lib/badges';
import { isLevelComplete } from '../../lib/unlock';
import type { Lesson } from '../../types/content';
import type { ChallengeProgress, LessonProgress } from '../../store/progress';

type Props = {
  lessons: Lesson[];
  lessonProg: Record<string, LessonProgress>;
  challenges: Record<string, ChallengeProgress>;
};

function ChallengeRow({ l, c }: { l: Lesson; c?: ChallengeProgress }) {
  const k = c?.confirmed ? 'confirmed' : c?.done ? 'waiting' : 'notyet';
  const icon = { confirmed: 'check_circle', waiting: 'schedule', notyet: 'radio_button_unchecked' }[k];
  return (
    <li className="cha-row" data-testid={`challenge-${l.id}`}>
      <Icon name={l.icon} />
      <span className="cha-b">
        <LangText as="span" text={l.title} className="tile-t" />
        <span className={`cha-s ${k === 'confirmed' ? 'ok' : ''}`}>
          <Icon name={icon} />
          <LangText k={`challenges.state.${k}`} />
        </span>
      </span>
    </li>
  );
}

export default function Challenges({ lessons, lessonProg, challenges }: Props) {
  const ch = lessons.filter((l) => l.type === 'challenge');
  const badges = moduleBadges(lessons, lessonProg);
  const levels = Array.from(new Set(lessons.map((l) => l.level))).sort((a, b) => a - b);
  return (
    <Screen titleKey="challenges.title">
      <section className="cha-sec">
        {ch.length ? (
          <ul className="cha-list">
            {ch.map((l) => (
              <ChallengeRow key={l.id} l={l} c={challenges[l.id]} />
            ))}
          </ul>
        ) : (
          <LangText as="p" k="challenges.list.empty" />
        )}
      </section>
      <section className="cha-sec">
        <LangText as="h2" k="challenges.badges.title" />
        <ul className="cha-grid">
          {badges.map((b) => (
            <li key={b.id} className={`cha-badge ${b.done ? 'earned' : 'open'}`} data-testid={`badge-${b.id}`}>
              <Icon name="workspace_premium" size={40} className={b.done ? 'fill' : undefined} />
              <span className="cha-bn">{b.module}</span>
              {b.done ? null : <LangText as="span" k="challenges.state.notyet" className="tile-h" />}
            </li>
          ))}
        </ul>
      </section>
      <section className="cha-sec">
        <LangText as="h2" k="challenges.levels.title" />
        {levels.map((lv) => {
          const ok = isLevelComplete(lessons, lessonProg, lv);
          return (
            <div key={lv} className="cha-lv" data-testid={`cert-${lv}`}>
              <BigButton to={`/certificate/${lv}`} disabled={!ok} icon={ok ? 'workspace_premium' : 'lock'}>
                <LangText k="challenges.level.btn" vars={{ n: lv }} />
              </BigButton>
              {ok ? null : <LangText as="p" k="challenges.level.locked" className="tile-h" />}
            </div>
          );
        })}
      </section>
    </Screen>
  );
}
