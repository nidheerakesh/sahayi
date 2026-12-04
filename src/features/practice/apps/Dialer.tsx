import { useState } from 'react';
import Icon from '../../../components/Icon';
import { useT } from '../../../lib/i18n';
import Tap from '../Tap';

const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export default function Dialer() {
  const t = useT();
  const [num, setNum] = useState('');
  const [calling, setCalling] = useState(false);

  const press = (d: string) => {
    setCalling(false);
    setNum((n) => (n.length < 15 ? n + d : n));
  };

  return (
    <>
      <div className="sim-display" data-testid="dialer-num">
        {num}
        {calling ? <span className="sim-calling">{` ${t('practice.phone.calling')}`}</span> : null}
      </div>
      <div className="sim-keys">
        {digits.map((d) => (
          <Tap key={d} id={`key-${d}`} className="sim-key" onClick={() => press(d)}>
            {d}
          </Tap>
        ))}
        <span />
        <Tap id="key-0" className="sim-key" onClick={() => press('0')}>
          0
        </Tap>
        <Tap id="key-delete" className="sim-key" label={t('practice.phone.delete')} onClick={() => setNum((n) => n.slice(0, -1))}>
          <Icon name="backspace" size={28} />
        </Tap>
      </div>
      <Tap id="call" className="sim-call" onClick={() => setCalling(true)}>
        <Icon name="call" size={28} />
        <span>{t('practice.phone.call')}</span>
      </Tap>
    </>
  );
}
