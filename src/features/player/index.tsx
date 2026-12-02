import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Dots from '../../components/Dots';
import Icon from '../../components/Icon';
import LangText from '../../components/LangText';
import Screen from '../../components/Screen';
import { lessonById } from '../../lib/content';
import { tr, useT } from '../../lib/i18n';
import { useSettings, useStore } from '../../store';
import type { Lesson, LessonType, Mark, Step } from '../../types/content';
import { speak, stop } from './listen';
import './player.css';

const supported: LessonType[] = ['guide', 'review'];

const imageUrls = import.meta.glob('../../../content/**/*.{svg,png,jpg,jpeg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const clamp = (n: number, last: number): number => Math.max(0, Math.min(n, last));

type BtnProps = {
  k: string;
  icon: string;
  variant?: 'primary' | 'secondary';
  testId: string;
  onClick: () => void;
};

function Btn({ k, icon, variant = 'secondary', testId, onClick }: BtnProps) {
  return (
    <button type="button" className={`big ${variant}`} data-testid={testId} onClick={onClick}>
      <Icon name={icon} />
      <LangText className="big-t" k={k} />
    </button>
  );
}

function HomeLink() {
  return (
    <Link to="/" className="big primary" data-testid="home">
      <Icon name="home" />
      <LangText className="big-t" k="nav.home" />
    </Link>
  );
}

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

type GuideProps = { lesson: Lesson; steps: Step[] };

function Guide({ lesson, steps }: GuideProps) {
  const t = useT();
  const st = useSettings();
  const id = lesson.id;
  const stored = useStore((s) => s.progress.lessons[id]);
  const openLesson = useStore((s) => s.openLesson);
  const setStep = useStore((s) => s.setStep);
  const completeLesson = useStore((s) => s.completeLesson);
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
    setFinished(true);
  };

  const again = () => {
    setFinished(false);
    go(0);
  };

  const step = steps[i];
  const img = step.image ? imageUrls[`../../../content/${step.image}`] : undefined;
  const lang = st.lang === 'en' ? 'en' : 'ml';

  const listen = () => speak(tr(step.text, lang, st), lang);

  if (finished) {
    return (
      <Screen title={lesson.title}>
        <LangText as="h2" k="player.finishedTitle" />
        <LangText as="p" k="player.finishedText" />
        <div className="player-row">
          <Btn k="player.again" icon="replay" testId="again" onClick={again} />
          <HomeLink />
        </div>
      </Screen>
    );
  }

  return (
    <Screen title={lesson.title}>
      <div className="player-progress">
        <Dots n={steps.length} i={i} />
      </div>

      {img ? (
        <div className="player-pic">
          <img src={img} alt={t('player.picture')} />
          {step.mark ? <Pointer m={step.mark} /> : null}
        </div>
      ) : null}

      <LangText as="p" className="player-step" text={step.text} />

      <div className="player-row">
        <Btn k="player.listen" icon="volume_up" testId="listen" onClick={listen} />
        <Btn k="player.repeat" icon="restart_alt" testId="repeat" onClick={listen} />
      </div>

      {step.why ? (
        <>
          <Btn k="player.why" icon="help" testId="why" onClick={() => setWhy(!why)} />
          {why ? <LangText as="p" text={step.why} /> : null}
        </>
      ) : null}

      <div className="player-row">
        {i > 0 ? <Btn k="player.prev" icon="arrow_back" testId="prev" onClick={() => go(i - 1)} /> : null}
        {i < last ? (
          <Btn k="player.next" icon="arrow_forward" variant="primary" testId="next" onClick={() => go(i + 1)} />
        ) : (
          <Btn k="player.done" icon="check_circle" variant="primary" testId="done" onClick={finish} />
        )}
      </div>

      {i === last ? (
        <div className="player-row">
          <Btn k="player.again" icon="replay" testId="again" onClick={() => go(0)} />
        </div>
      ) : null}
    </Screen>
  );
}

export default function Player() {
  const { id = '' } = useParams();
  const lesson = lessonById(id);
  if (!lesson) return <Missing />;
  const steps = lesson.steps ?? [];
  if (!supported.includes(lesson.type) || steps.length === 0) return <ComingSoon />;
  return <Guide key={lesson.id} lesson={lesson} steps={steps} />;
}
