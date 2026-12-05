import Icon from '../../../components/Icon';
import { useT } from '../../../lib/i18n';

export function Clock() {
  const t = useT();
  return (
    <>
      <h2 className="sim-title">{t('practice.app.clock')}</h2>
      <p className="sim-big">10:30</p>
      <div className="sim-row">
        <span className="sim-strong">6:00</span>
        <span>{t('practice.clock.alarm')}</span>
      </div>
    </>
  );
}

export function Calculator() {
  const t = useT();
  return (
    <>
      <h2 className="sim-title">{t('practice.app.calculator')}</h2>
      <p className="sim-display">12 + 30 = 42</p>
      <div className="sim-keys" aria-hidden="true">
        {['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '+', '='].map((k) => (
          <span key={k} className="sim-key">
            {k}
          </span>
        ))}
      </div>
    </>
  );
}

export function Gallery() {
  const t = useT();
  return (
    <>
      <h2 className="sim-title">{t('practice.app.gallery')}</h2>
      <div className="sim-photos" aria-hidden="true">
        {['landscape', 'family_restroom', 'park', 'local_florist', 'cake', 'pets'].map((i) => (
          <span key={i} className="sim-photo">
            <Icon name={i} size={40} />
          </span>
        ))}
      </div>
      <p className="sim-note">{t('practice.gallery.note')}</p>
    </>
  );
}
