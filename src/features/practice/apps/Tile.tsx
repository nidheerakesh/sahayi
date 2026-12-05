import Icon from '../../../components/Icon';
import { lookup } from '../../../lib/i18n';
import { useSim } from '../sim';
import type { SimScreen } from '../targets';
import Tap from '../Tap';

export type AppName = 'phone' | 'contacts' | 'messages' | 'chat' | 'camera' | 'settings' | 'pay' | 'clock' | 'calculator' | 'gallery';

const look: Record<AppName, [string, string]> = {
  phone: ['call', '#2e7d32'],
  contacts: ['contacts', '#1565c0'],
  messages: ['sms', '#6a1b9a'],
  chat: ['chat', '#00838f'],
  camera: ['photo_camera', '#546e7a'],
  settings: ['settings', '#ad1457'],
  pay: ['payments', '#ef6c00'],
  clock: ['schedule', '#37474f'],
  calculator: ['calculate', '#5d4037'],
  gallery: ['photo_library', '#c62828'],
};

export const nameOf = (a: AppName): string => lookup('en', `practice.app.${a}`);

export default function Tile({ app }: { app: AppName }) {
  const { go } = useSim();
  const [icon, bg] = look[app];
  return (
    <Tap id={`app-${app}`} className="sim-tile" onClick={() => go(app as SimScreen)}>
      <span className="sim-tile-ic" style={{ background: bg }}>
        <Icon name={icon} size={36} />
      </span>
      <span className="sim-tile-t" lang="en">
        {nameOf(app)}
      </span>
    </Tap>
  );
}
