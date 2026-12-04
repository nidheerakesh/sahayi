import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Dots from '../../components/Dots';
import Icon from '../../components/Icon';
import LangText from '../../components/LangText';
import ListenButton from '../../components/ListenButton';
import Screen from '../../components/Screen';
import { lessonById, symbolById, symbols } from '../../lib/content';
import { speak, stop } from '../../lib/audio';
import { useT } from '../../lib/i18n';
import { pick } from '../../lib/vary';
import { useStore } from '../../store';
import type { Lesson, LessonType, Mark, Step, SymbolEntry } from '../../types/content';
import SafetyScenario from './types/SafetyScenario';
import SymbolQuiz from './types/SymbolQuiz';
import ChallengeNote from './types/Challenge';
import { Btn, Finished, HomeLink, Skip, clamp } from './types/shared';
import './player.css';

const supported: LessonType[] = ['guide', 'review', 'challenge'];

const imageUrls = import.meta.glob('../../../content/**/*.{svg,png,jpg,jpeg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

function Pointer({ m }: { m: Mark }) {
  const pos: CSSProperties = { left: `${m.x}%`, top: `${m.y}%` };
  if (m.kind === 'arrow') {
    return (
      <span className="player-mark arrow" style={pos} aria-hidden="true">
        <Icon name="arrow_downward" size={44} />
      </span>
    );
  }
  return <span className="player-mark circle" style={{ ...pos, width: `${(m.r ?? 8) * 2}%` }} aria-hidden="true" />;
}

function Missing() {
  return (
    <Screen titleKey="route.lesson">
      <LangText as="p" k="player.notFound" />
      <HomeLink />
    </Screen>
  );
}

function ComingSoon() {
  const nav = useNavigate();
  const loc = useLocation();
  const back = () => (loc.key === 'default' ? nav('/') : nav(-1));
  return (
    <Screen titleKey="route.lesson">
      <LangText as="p" k="player.comingSoon" />
      <Btn k="nav.back" icon="arrow_back" testId="back" onClick={back} />
      <HomeLink />
    </Screen>
  );
}

type GuideProps = { lesson: Lesson; steps: Step[]; challenge?: boolean };

function Guide({ lesson, steps, challenge }: GuideProps) {
  const t = useT();
  const id = lesson.id;
  const stored = useStore((s) => s.progress.lessons[id]);
  const brand = useStore((s) => s.settings.brand);
  const nav = useStore((s) => s.settings.nav);
  const openLesson = useStore((s) => s.openLesson);
  const setStep = useStore((s) => s.setStep);
  const completeLesson = useStore((s) => s.completeLesson);
  const setChallenge = useStore((s) => s.setChallenge);
  const last = steps.length - 1;
  const [i, setI] = useState(() => clamp(stored?.step ?? 0, last));
  const [why, setWhy] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    openLesson(id);
  }, [id, openLesson]);

  const go = (n: number) => {
    const k = clamp(n, last);
    stop();
    setI(k);
    setWhy(false);
    setStep(id, k);
  };

  const finish = () => {
    stop();
    completeLesson(id, (stored?.stars ?? 0) + 1);
    if (challenge) setChallenge(id, { done: true });
    setFinished(true);
  };

  const again = () => {
    setFinished(false);
    go(0);
  };

  const step = pick(steps[i], { brand, nav });
  const sk = step === steps[i] ? i : `${i}-v`;
  const img = step.image ? imageUrls[`../../../content/${step.image}`] : undefined;

  const repeat = () => {
    void speak({ lesson: id, step: sk, lang: t.lang, text: step.text });
  };

  if (finished) {
    return (
      <Finished lesson={lesson} onAgain={again}>
        {challenge ? <ChallengeNote id={id} /> : null}
      </Finished>
    );
  }

  return (
    <Screen title={lesson.title}>
      <div className="player-progress">
        <Dots n={steps.length} i={i} />
      </div>

      <LangText as="p" className="player-step" text={step.text} />

      <div className="player-row player-nav">
        {i > 0 ? <Btn k="player.prev" icon="arrow_back" testId="prev" onClick={() => go(i - 1)} /> : null}
        {i < last ? (
          <Btn k="player.next" icon="arrow_forward" variant="primary" testId="next" onClick={() => go(i + 1)} />
        ) : (
          <Btn
            k={challenge ? 'player.challengeDone' : 'player.done'}
            icon="check_circle"
            variant="primary"
            testId="done"
            onClick={finish}
          />
        )}
      </div>

      {i === 0 && !challenge ? <Skip id={id} /> : null}

      {i === last ? (
        <div className="player-row">
          <Btn k="player.again" icon="replay" testId="again" onClick={() => go(0)} />
        </div>
      ) : null}

      {img ? (
        <div className="player-pic">
          <img src={img} alt={t('player.picture')} />
          {step.mark ? <Pointer m={step.mark} /> : null}
        </div>
      ) : null}

      <div className="player-row">
        <div>
          <ListenButton key={i} lesson={id} step={sk} text={step.text} />
        </div>
        <Btn k="player.repeat" icon="restart_alt" testId="repeat" onClick={repeat} />
      </div>

      {step.why ? (
        <>
          <Btn k="player.why" icon="help" testId="why" onClick={() => setWhy(!why)} />
          {why ? <LangText as="p" text={step.why} /> : null}
        </>
      ) : null}
    </Screen>
  );
}

export default function Player() {
  const { id = '' } = useParams();
  const lesson = lessonById(id);
  if (!lesson) return <Missing />;
  if (lesson.type === 'symbol-quiz') {
    const items = (lesson.quiz?.symbols ?? []).map((x) => symbolById(x)).filter((x): x is SymbolEntry => !!x);
    return items.length ? <SymbolQuiz key={lesson.id} lesson={lesson} items={items} pool={symbols} /> : <ComingSoon />;
  }
  if (lesson.type === 'safety-scenario') {
    return lesson.scenario ? <SafetyScenario key={lesson.id} lesson={lesson} sc={lesson.scenario} /> : <ComingSoon />;
  }
  const steps = lesson.steps ?? [];
  if (!supported.includes(lesson.type) || steps.length === 0) return <ComingSoon />;
  return <Guide key={lesson.id} lesson={lesson} steps={steps} challenge={lesson.type === 'challenge'} />;
}
