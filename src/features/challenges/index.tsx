import { useParams } from 'react-router-dom';
import { lessons } from '../../lib/content';
import { useProgress } from '../../store';
import Certificate from './Certificate';
import Challenges from './Challenges';
import './challenges.css';

export default function Feature() {
  const { level } = useParams();
  const p = useProgress();
  if (level === undefined) return <Challenges lessons={lessons} lessonProg={p.lessons} challenges={p.challenges} />;
  return <Certificate lessons={lessons} progress={p.lessons} level={Number(level)} />;
}
