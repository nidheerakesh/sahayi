import Icon from '../../../components/Icon';
import LangText from '../../../components/LangText';
import { useStore } from '../../../store';

type Props = { id: string };

export default function ChallengeNote({ id }: Props) {
  const c = useStore((s) => s.progress.challenges[id]);
  if (c?.confirmed) {
    return (
      <p role="status" className="player-fb ok">
        <Icon name="verified" />
        <LangText k="player.familyConfirmed" />
      </p>
    );
  }
  return (
    <p role="status" className="player-fb">
      <Icon name="hourglass_top" />
      <LangText k="player.waitFamily" />
    </p>
  );
}
