import Icon from '../../../components/Icon';
import { lookup } from '../../../lib/i18n';
import { appIcon } from '../model';
import { useSim } from '../sim';
import Tap from '../Tap';

const order = ['phone', 'contacts', 'messages', 'chat', 'camera', 'settings', 'pay'] as const;

const colour: Record<(typeof order)[number], string> = {
  phone: '#2e7d32',
  contacts: '#1565c0',
  messages: '#6a1b9a',
  chat: '#00838f',
  camera: '#546e7a',
  settings: '#ad1457',
  pay: '#ef6c00',
};

export default function Home() {
  const { go } = useSim();
  return (
    <div className="sim-grid">
      {order.map((app) => (
        <Tap key={app} id={`app-${app}`} className="sim-tile" onClick={() => go(app)}>
          <span className="sim-tile-ic" style={{ background: colour[app] }}>
            <Icon name={appIcon[app]} size={36} />
          </span>
          <span className="sim-tile-t" lang="en">
            {lookup('en', `practice.app.${app}`)}
          </span>
        </Tap>
      ))}
    </div>
  );
}
