import { useState } from 'react';
import Icon from '../../../components/Icon';
import { useT } from '../../../lib/i18n';
import { useSim } from '../sim';
import Tap from '../Tap';

type Kind = 'text' | 'voice';

export default function Chat() {
  const t = useT();
  const { st } = useSim();
  const [sent, setSent] = useState<Kind[]>([]);
  const [rec, setRec] = useState(false);
  const [last, setLast] = useState<string | null>(null);

  const mic = () => {
    if (rec) {
      setRec(false);
      setSent((s) => [...s, 'voice']);
      setLast('practice.chat.voiceSent');
    } else {
      setRec(true);
      setLast(null);
    }
  };

  const send = () => {
    setSent((s) => [...s, 'text']);
    setLast('practice.chat.sent');
  };

  return (
    <>
      <h2 className="sim-title">{t(st.thread)}</h2>
      <div className="sim-thread-box">
        {sent.map((k, i) => (
          <div key={i} className="sim-bubble">
            {k === 'text' ? t('practice.chat.hello') : t('practice.chat.mic')}
          </div>
        ))}
        {last ? <p className="sim-note">{t(last)}</p> : null}
        {rec ? (
          <p className="sim-note">
            <Icon name="mic" size={22} />
            <span>{t('practice.chat.recording')}</span>
          </p>
        ) : null}
      </div>
      <div className="sim-composer">
        <span className="sim-compose-text">{t('practice.chat.hello')}</span>
        <Tap id="chat-mic" className={`sim-round ${rec ? 'on' : ''}`} label={t('practice.chat.mic')} onClick={mic}>
          <Icon name={rec ? 'stop' : 'mic'} size={26} />
        </Tap>
        <Tap id="chat-send" className="sim-round primary" label={t('practice.chat.send')} onClick={send}>
          <Icon name="send" size={26} />
        </Tap>
      </div>
    </>
  );
}
