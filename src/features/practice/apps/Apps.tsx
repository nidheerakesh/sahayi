import Icon from '../../../components/Icon';
import { useT } from '../../../lib/i18n';
import { useSim } from '../sim';
import { hasDrawer } from '../skin';
import Tile, { nameOf } from './Tile';
import type { AppName } from './Tile';

const extra: AppName[] = ['clock', 'calculator', 'gallery'];
const all = ([...extra, 'phone', 'contacts', 'messages', 'chat', 'camera', 'settings', 'pay'] as AppName[]).sort((a, b) =>
  nameOf(a).localeCompare(nameOf(b)),
);

export default function Apps() {
  const t = useT();
  const { skin } = useSim();
  const drawer = hasDrawer(skin);
  return (
    <div className="sim-home">
      {drawer ? (
        <div className="sim-search" aria-hidden="true">
          <Icon name="search" size={24} />
          <span>{t('practice.apps.search')}</span>
        </div>
      ) : null}
      <div className="sim-grid">
        {(drawer ? all : extra).map((a) => (
          <Tile key={a} app={a} />
        ))}
      </div>
      {drawer ? null : (
        <div className="sim-more">
          <span className="sim-dots" aria-hidden="true">
            <span />
            <span className="on" />
          </span>
        </div>
      )}
    </div>
  );
}
