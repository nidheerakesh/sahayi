import { useCallback, useEffect, useState } from 'react';

export type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

export function useInstallPrompt() {
  const [ev, setEv] = useState<InstallEvent | null>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const on = (e: Event) => {
      e.preventDefault();
      setEv(e as InstallEvent);
    };
    const ok = () => {
      setEv(null);
      setDone(true);
    };
    window.addEventListener('beforeinstallprompt', on);
    window.addEventListener('appinstalled', ok);
    return () => {
      window.removeEventListener('beforeinstallprompt', on);
      window.removeEventListener('appinstalled', ok);
    };
  }, []);
  const install = useCallback(async () => {
    if (!ev) return false;
    await ev.prompt();
    const r = await ev.userChoice;
    setEv(null);
    if (r.outcome === 'accepted') setDone(true);
    return r.outcome === 'accepted';
  }, [ev]);
  return { canInstall: ev !== null, installed: done, install };
}
