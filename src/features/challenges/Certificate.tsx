import BigButton from '../../components/BigButton';
import Icon from '../../components/Icon';
import LangText from '../../components/LangText';
import Screen from '../../components/Screen';
import { defaultAddress, fill, lookup } from '../../lib/i18n';
import { isLevelComplete } from '../../lib/unlock';
import { useSettings } from '../../store';
import type { LessonProgress } from '../../store/progress';
import type { Lang, Lesson } from '../../types/content';

type Props = {
  lessons: Lesson[];
  progress: Record<string, LessonProgress>;
  level: number;
};

const langs: Lang[] = ['ml', 'en'];

const dateIn = (l: Lang, ts: number): string =>
  new Date(ts).toLocaleDateString(l === 'ml' ? 'ml-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export default function Certificate({ lessons, progress, level }: Props) {
  const st = useSettings();
  const ls = lessons.filter((l) => l.level === level);
  const ok = ls.length > 0 && isLevelComplete(lessons, progress, level);
  if (!ok) {
    return (
      <Screen titleKey="route.certificate">
        <LangText as="p" k="challenges.cert.locked" vars={{ n: level }} />
        <BigButton to="/learn" variant="primary" icon="school">
          <LangText k="challenges.cert.learn" />
        </BigButton>
      </Screen>
    );
  }
  const last = Math.max(...ls.map((l) => progress[l.id]?.doneAt ?? 0));
  const nm = (l: Lang) => st.name || st.address || defaultAddress[l];
  return (
    <Screen titleKey="route.certificate">
      <section className="cert" data-testid="certificate">
        {langs.map((l) => (
          <div key={l} className="cert-l" lang={l}>
            <p className="cert-lvl">{fill(lookup(l, 'challenges.cert.level'), { n: level })}</p>
            <p className="cert-body">
              {fill(lookup(l, 'challenges.cert.body'), { n: level, name: nm(l) })}
            </p>
            {last > 0 ? (
              <p className="cert-date">{fill(lookup(l, 'challenges.cert.date'), { date: dateIn(l, last) })}</p>
            ) : null}
          </div>
        ))}
      </section>
      <div className="cert-actions">
        <button type="button" className="big primary" onClick={() => window.print()} data-testid="print">
          <Icon name="print" />
          <LangText className="big-t" k="challenges.cert.print" />
        </button>
      </div>
    </Screen>
  );
}
