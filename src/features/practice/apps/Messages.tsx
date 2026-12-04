import { useT } from '../../../lib/i18n';
import { useSim } from '../sim';
import Tap from '../Tap';

const threads = [
  { id: 'amma', nameKey: 'practice.name.amma', textKey: 'practice.thread.amma' },
  { id: 'ravi', nameKey: 'practice.name.ravi', textKey: 'practice.thread.ravi' },
];

export default function Messages() {
  const t = useT();
  const { go, setSt } = useSim();
  return (
    <>
      <h2 className="sim-title">{t('practice.app.messages')}</h2>
      <ul className="sim-list">
        {threads.map((th) => (
          <li key={th.id}>
            <Tap
              id={`thread-${th.id}`}
              className="sim-row sim-thread"
              onClick={() => {
                setSt({ thread: th.nameKey });
                go('chat');
              }}
            >
              <span className="sim-strong">{t(th.nameKey)}</span>
              <span>{t(th.textKey)}</span>
            </Tap>
          </li>
        ))}
      </ul>
    </>
  );
}
