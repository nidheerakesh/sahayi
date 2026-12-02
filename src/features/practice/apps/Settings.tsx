import Icon from '../../../components/Icon';
import { useT } from '../../../lib/i18n';
import type { SimState } from '../sim';
import { useSim } from '../sim';
import Tap from '../Tap';

type Field = 'wifi' | 'bluetooth' | 'airplane';

const rows: { id: string; key: string; field: Field; icon: string }[] = [
  { id: 'toggle-wifi', key: 'practice.wifi', field: 'wifi', icon: 'wifi' },
  { id: 'toggle-bluetooth', key: 'practice.settings.bluetooth', field: 'bluetooth', icon: 'bluetooth' },
  { id: 'toggle-airplane', key: 'practice.settings.airplane', field: 'airplane', icon: 'airplanemode_active' },
];

export default function Settings() {
  const t = useT();
  const { st, setSt } = useSim();
  const flip = (f: Field) => {
    const next: Partial<SimState> = { [f]: !st[f] };
    setSt(next);
  };
  return (
    <>
      <h2 className="sim-title">{t('practice.app.settings')}</h2>
      <ul className="sim-list">
        {rows.map((r) => {
          const on = st[r.field];
          return (
            <li key={r.id}>
              <Tap id={r.id} className="sim-row sim-toggle" onClick={() => flip(r.field)}>
                <span className="sim-toggle-main">
                  <Icon name={r.icon} size={26} />
                  <span>{t(r.key)}</span>
                </span>
                <span className="sim-toggle-state">
                  <Icon name={on ? 'toggle_on' : 'toggle_off'} size={34} />
                  <span>{on ? t('practice.on') : t('practice.off')}</span>
                </span>
              </Tap>
            </li>
          );
        })}
      </ul>
    </>
  );
}
