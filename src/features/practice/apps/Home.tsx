import Icon from '../../../components/Icon';
import { useT } from '../../../lib/i18n';
import { useSim } from '../sim';
import { hasDrawer } from '../skin';
import Tap from '../Tap';
import Tile from './Tile';
import type { AppName } from './Tile';

const grid: AppName[] = ['contacts', 'chat', 'settings', 'pay'];
const dock: AppName[] = ['phone', 'messages', 'camera'];

export default function Home() {
  const t = useT();
  const { go, skin } = useSim();
  const drawer = hasDrawer(skin);
  return (
    <div className="sim-home">
      <div className="sim-clockw" aria-hidden="true">
        <span className="sim-clockw-t">10:30</span>
        <span>{t('practice.home.date')}</span>
      </div>
      <div className="sim-grid">
        {grid.map((a) => (
          <Tile key={a} app={a} />
        ))}
      </div>
      <div className="sim-more">
        {drawer ? (
          <Tap id="more-apps" className="sim-up" label={t('practice.home.allApps')} onClick={() => go('apps')}>
            <Icon name="keyboard_arrow_up" size={32} />
          </Tap>
        ) : (
          <>
            <span className="sim-dots" aria-hidden="true">
              <span className="on" />
              <span />
            </span>
            <Tap id="more-apps" className="sim-up" label={t('practice.home.nextPage')} onClick={() => go('apps')}>
              <Icon name="chevron_right" size={32} />
            </Tap>
          </>
        )}
      </div>
      <div className="sim-dock">
        {dock.map((a) => (
          <Tile key={a} app={a} />
        ))}
      </div>
    </div>
  );
}
