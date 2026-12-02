import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import fontUrl from 'material-symbols/material-symbols-outlined.woff2?url';
import BigButton from '../../components/BigButton';
import Icon from '../../components/Icon';
import LangText from '../../components/LangText';
import { useT } from '../../lib/i18n';
import './pwa.css';

export { VITE_VERSION, VITE_BUILD_DATE } from './version';
export { useInstallPrompt } from './useInstallPrompt';

export const inLesson = (p: string) => p.startsWith('/lesson/');

export default function Pwa() {
  const t = useT();
  const { pathname } = useLocation();
  const [need, setNeed] = useState(false);
  const [up, setUp] = useState<((r?: boolean) => Promise<void>) | null>(null);
  useEffect(() => {
    const u = registerSW({
      onNeedRefresh: () => setNeed(true),
      onRegisteredSW: () => {
        void navigator.serviceWorker?.ready.then(() => fetch(fontUrl)).catch(() => undefined);
      },
    });
    setUp(() => u);
  }, []);
  if (!need || !up || inLesson(pathname)) return null;
  return (
    <div className="pwa-bar" role="status" data-testid="update-banner">
      <p className="pwa-msg">
        <Icon name="system_update" />
        <LangText k="pwa.update.msg" />
      </p>
      <BigButton variant="primary" icon="refresh" onClick={() => void up(true)} label={t('pwa.update.btn')}>
        <LangText k="pwa.update.btn" />
      </BigButton>
    </div>
  );
}
