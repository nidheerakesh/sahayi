import { useEffect, useState } from 'react';
import Icon from '../../../components/Icon';
import LangText from '../../../components/LangText';
import Screen from '../../../components/Screen';
import { useT } from '../../../lib/i18n';
import { useStore } from '../../../store';
import type { Lesson, Scenario } from '../../../types/content';
import { Btn, Finished, Skip } from './shared';

type Props = { lesson: Lesson; sc: Scenario };

const kindIcon: Record<Scenario['kind'], string> = {
  sms: 'sms',
  whatsapp: 'chat',
  call: 'call',
  popup: 'web_asset',
};

export default function SafetyScenario({ lesson, sc }: Props) {
  const t = useT();
  const id = lesson.id;
  const stored = useStore((s) => s.progress.lessons[id]);
  const openLesson = useStore((s) => s.openLesson);
  const completeLesson = useStore((s) => s.completeLesson);
  const [picked, setPicked] = useState<number | null>(null);
  const [rule, setRule] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    openLesson(id);
  }, [id, openLesson]);

  const again = () => {
    setPicked(null);
    setRule(false);
    setFinished(false);
  };

  const finish = () => {
    completeLesson(id, (stored?.stars ?? 0) + 1);
    setFinished(true);
  };

  if (finished) return <Finished lesson={lesson} onAgain={again} />;

  if (rule) {
    return (
      <Screen title={lesson.title}>
        <div className="scn-shield">
          <Icon name="shield" size={96} label={t('player.rule.shield')} />
        </div>
        <LangText as="h2" k="player.rule.title" />
        {lesson.rule ? <LangText as="p" className="scn-rule" text={lesson.rule} /> : null}
        <div className="player-row">
          <Btn k="player.iDidIt" icon="check_circle" variant="primary" testId="done" onClick={finish} />
        </div>
      </Screen>
    );
  }

  const c = picked === null ? undefined : sc.choices[picked];

  return (
    <Screen title={lesson.title}>
      <div className="scn-card" data-testid="scenario">
        <div className="scn-kind">
          <Icon name={kindIcon[sc.kind]} />
          <LangText k={`player.scenario.${sc.kind}`} />
        </div>
        <LangText as="p" className="scn-from" text={sc.from} />
        <LangText as="p" className="scn-bubble" text={sc.message} />
      </div>

      <LangText as="h2" k="player.scenario.pick" />

      <div className="player-choices">
        {sc.choices.map((o, k) => (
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

      {c ? (
        <div role="status" className={c.correct ? 'player-fb ok' : 'player-fb'} data-testid="feedback">
          <Icon name={c.correct ? 'check_circle' : 'cancel'} />
          <div>
            <LangText as="strong" k={c.correct ? 'player.scenario.right' : 'player.scenario.wrong'} />
            <LangText as="p" text={c.feedback} />
          </div>
        </div>
      ) : null}

      {picked === null ? <Skip id={id} /> : null}

      {c?.correct ? (
        <div className="player-row">
          <Btn k="player.scenario.continue" icon="arrow_forward" variant="primary" testId="next" onClick={() => setRule(true)} />
        </div>
      ) : null}
    </Screen>
  );
}
