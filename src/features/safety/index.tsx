import BigButton from '../../components/BigButton';
import Icon from '../../components/Icon';
import LangText from '../../components/LangText';
import ListenButton from '../../components/ListenButton';
import Screen from '../../components/Screen';
import { lessons } from '../../lib/content';
import rules from '../../../content/defaults/safety.json';
import type { T } from '../../types/content';
import './safety.css';

type Rule = { id: string; text: T; icon: string; todoReview?: boolean };

const all = rules as Rule[];

export default function Feature() {
  const sc = lessons.filter((l) => l.type === 'safety-scenario');
  return (
    <Screen titleKey="route.safety">
      <LangText as="p" k="safety.intro" />
      <div className="sf-list">
        {all.map((r) => (
          <section key={r.id} className="sf-card" data-testid={`rule-${r.id}`}>
            <div className="sf-rule">
              <Icon name={r.icon} size={40} />
              <LangText text={r.text} />
            </div>
            <ListenButton lesson="safety" step={r.id} text={r.text} />
          </section>
        ))}
      </div>
      <LangText as="h2" className="sf-h" k="safety.scenarios" />
      {sc.length ? (
        <div className="sf-list" data-testid="scenarios">
          {sc.map((l) => (
            <BigButton key={l.id} icon={l.icon} to={`/lesson/${l.id}`}>
              <LangText text={l.title} />
            </BigButton>
          ))}
        </div>
      ) : (
        <LangText as="p" k="safety.none" />
      )}
      <BigButton icon="warning" to="/symbols?cat=payments">
        <LangText k="safety.symbols" />
      </BigButton>
    </Screen>
  );
}
