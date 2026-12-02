import Screen from '../../components/Screen';
import LangText from '../../components/LangText';
import { lessons } from '../../lib/content';
import { useProgress } from '../../store';
import LevelTree from './LevelTree';
import './learn.css';

export default function Feature() {
  const p = useProgress();
  return (
    <Screen titleKey="route.learn">
      {lessons.length ? (
        <LevelTree lessons={lessons} progress={p.lessons} />
      ) : (
        <LangText as="p" k="learn.empty" />
      )}
    </Screen>
  );
}
