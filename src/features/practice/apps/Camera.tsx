import { useState } from 'react';
import Icon from '../../../components/Icon';
import { useT } from '../../../lib/i18n';
import Tap from '../Tap';

export default function Camera() {
  const t = useT();
  const [shot, setShot] = useState(false);
  return (
    <>
      <h2 className="sim-title">{t('practice.app.camera')}</h2>
      <div className="sim-viewfinder">
        <Icon name="landscape" size={72} />
      </div>
      {shot ? (
        <p className="sim-note">
          <Icon name="check_circle" size={22} />
          <span>{t('practice.camera.saved')}</span>
        </p>
      ) : null}
      <div className="sim-shutter-row">
        <Tap id="shutter" className="sim-shutter" label={t('practice.camera.shutter')} onClick={() => setShot(true)}>
          <Icon name="radio_button_checked" size={56} />
        </Tap>
      </div>
    </>
  );
}
