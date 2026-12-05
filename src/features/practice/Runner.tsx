import { useState } from 'react';
import BigButton from '../../components/BigButton';
import Dots from '../../components/Dots';
import Icon from '../../components/Icon';
import LangText from '../../components/LangText';
import Screen from '../../components/Screen';
import { hintOf } from '../../lib/vary';
import { useSettings } from '../../store';
import type { Drill } from '../../types/content';
import Frame from './Frame';
import { isDone, needsHelp, startRun, tap } from './model';
import type { Run } from './model';

type Props = { drill: Drill };

export default function Runner({ drill }: Props) {
  const st = useSettings();
  const [run, setRun] = useState<Run>(startRun);
  const [helpAt, setHelpAt] = useState<number | null>(null);
  const n = drill.steps.length;
  const done = isDone(run, n);
  const step = drill.steps[run.i];
  const hl = !done && helpAt === run.i ? step.target : null;

  const onTap = (id: string) => setRun((r) => tap(r, id, drill.steps));

  const again = () => {
    setRun(startRun);
    setHelpAt(null);
  };

  return (
    <Screen title={drill.title}>
      {done ? (
        <section className="sim-done">
          <Icon name="check_circle" size={64} />
          <LangText as="h2" k="practice.done.title" />
          <LangText as="p" k="practice.done.text" />
          <BigButton to="/" variant="primary" icon="home">
            <LangText k="nav.home" />
          </BigButton>
          <BigButton variant="secondary" icon="refresh" onClick={again}>
            <LangText k="practice.again" />
          </BigButton>
        </section>
      ) : (
        <>
          <section className="sim-hint">
            <Dots n={n} i={run.i} />
            <LangText as="p" className="sim-hint-t" text={hintOf(step, st)} />
            {needsHelp(run) ? <LangText as="p" className="sim-hint-help" k="practice.help.hint" /> : null}
          </section>
          <Frame start={drill.app} hl={hl} onTap={onTap} />
          <BigButton variant="secondary" icon="help" onClick={() => setHelpAt(run.i)}>
            <LangText k="practice.help.show" />
          </BigButton>
        </>
      )}
    </Screen>
  );
}
