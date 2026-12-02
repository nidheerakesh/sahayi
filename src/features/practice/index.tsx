import { useParams } from 'react-router-dom';
import BigButton from '../../components/BigButton';
import LangText from '../../components/LangText';
import Screen from '../../components/Screen';
import { drillById, drills } from '../../lib/content';
import { appIcon } from './model';
import Runner from './Runner';

function List() {
  return (
    <Screen titleKey="route.practice">
      <LangText as="p" k="practice.list.intro" />
      {drills.length ? (
        drills.map((d) => (
          <BigButton key={d.id} to={`/practice/${d.id}`} icon={appIcon[d.app]}>
            <LangText text={d.title} />
          </BigButton>
        ))
      ) : (
        <LangText as="p" k="practice.empty" />
      )}
    </Screen>
  );
}

export default function Feature() {
  const { drillId } = useParams();
  if (!drillId) return <List />;
  const d = drillById(drillId);
  if (!d) {
    return (
      <Screen titleKey="route.practice">
        <LangText as="p" k="practice.notFound" />
        <BigButton to="/practice" icon="arrow_back">
          <LangText k="practice.all" />
        </BigButton>
      </Screen>
    );
  }
  return <Runner key={d.id} drill={d} />;
}
