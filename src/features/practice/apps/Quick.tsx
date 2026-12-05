import Icon from '../../../components/Icon';
import { useT } from '../../../lib/i18n';
import { useSim } from '../sim';
import type { SimState } from '../sim';
import Tap from '../Tap';

type Field = 'wifi' | 'bluetooth' | 'torch' | 'airplane';

const tiles: { id: string; key: string; field: Field; icon: string }[] = [
  { id: 'qs-wifi', key: 'practice.wifi', field: 'wifi', icon: 'wifi' },
  { id: 'qs-bluetooth', key: 'practice.settings.bluetooth', field: 'bluetooth', icon: 'bluetooth' },
  { id: 'qs-torch', key: 'practice.quick.torch', field: 'torch', icon: 'flashlight_on' },
  { id: 'qs-airplane', key: 'practice.settings.airplane', field: 'airplane', icon: 'airplanemode_active' },
];

export default function Quick() {
  const t = useT();
  const { st, setSt, skin } = useSim();
  const flip = (f: Field) => {
    const next: Partial<SimState> = { [f]: !st[f] };
    setSt(next);
  };
  return (
    <div className={`sim-qs sim-qs-${skin}`}>
      <div className="sim-bright" aria-hidden="true">
        <Icon name="light_mode" size={24} />
        <span className="sim-bright-bar" />
      </div>
      <div className="sim-qs-tiles">
        {tiles.map((x) => {
          const on = st[x.field];
          return (
            <Tap key={x.id} id={x.id} className={`sim-qt${on ? ' on' : ''}`} onClick={() => flip(x.field)}>
              <span className="sim-qt-ic">
                <Icon name={x.icon} size={28} />
              </span>
              <span className="sim-qt-t">{t(x.key)}</span>
              <span className="sim-qt-s">{on ? t('practice.on') : t('practice.off')}</span>
            </Tap>
          );
        })}
      </div>
    </div>
  );
}
