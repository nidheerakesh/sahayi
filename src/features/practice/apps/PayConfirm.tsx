import { useState } from 'react';
import Icon from '../../../components/Icon';
import { useT } from '../../../lib/i18n';
import { useSim } from '../sim';
import Tap from '../Tap';

export default function PayConfirm() {
  const t = useT();
  const { back } = useSim();
  const [done, setDone] = useState(false);
  return (
    <>
      <h2 className="sim-title">{t('practice.pay.confirm')}</h2>
      <p className="sim-warn">
        <Icon name="shield" size={22} />
        <span>{t('practice.pay.noPin')}</span>
      </p>
      {done ? (
        <p className="sim-note">
          <Icon name="check_circle" size={22} />
          <span>{t('practice.pay.result')}</span>
        </p>
      ) : null}
      <Tap id="pay-confirm" className="sim-btn primary" onClick={() => setDone(true)}>
        <span>{t('practice.pay.yes')}</span>
      </Tap>
      <Tap id="pay-cancel" className="sim-btn" onClick={back}>
        <span>{t('practice.cancel')}</span>
      </Tap>
    </>
  );
}
