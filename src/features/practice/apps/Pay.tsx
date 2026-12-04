import { useState } from 'react';
import Icon from '../../../components/Icon';
import { useT } from '../../../lib/i18n';
import { useSim } from '../sim';
import Tap from '../Tap';

export default function Pay() {
  const t = useT();
  const { go } = useSim();
  const [shown, setShown] = useState(false);
  const [scan, setScan] = useState(false);
  return (
    <>
      <h2 className="sim-title">{t('practice.app.pay')}</h2>
      <p className="sim-warn">
        <Icon name="shield" size={22} />
        <span>{t('practice.pay.noPin')}</span>
      </p>
      <div className="sim-card">
        <div className="sim-field">
          <span className="sim-label">{t('practice.pay.balance')}</span>
          <span className="sim-value">{shown ? 'Rs 2,450' : t('practice.pay.hidden')}</span>
        </div>
        <Tap id="pay-eye" className="sim-chip" label={t('practice.pay.show')} onClick={() => setShown((s) => !s)}>
          <Icon name={shown ? 'visibility_off' : 'visibility'} size={22} />
          <span>{t('practice.pay.show')}</span>
        </Tap>
      </div>
      <Tap id="pay-scan" className="sim-btn" onClick={() => setScan((s) => !s)}>
        <Icon name="qr_code_scanner" size={28} />
        <span>{t('practice.pay.scan')}</span>
      </Tap>
      {scan ? (
        <p className="sim-note">
          <span>{t('practice.pay.scanNote')}</span>
        </p>
      ) : null}
      <Tap id="pay-contact" className="sim-btn primary" onClick={() => go('pay-confirm')}>
        <Icon name="person" size={28} />
        <span>{t('practice.pay.contact')}</span>
      </Tap>
    </>
  );
}
